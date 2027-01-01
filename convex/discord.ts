import { ConvexError, v } from "convex/values"
import type { Id } from "./_generated/dataModel"
import type { MutationCtx, QueryCtx } from "./_generated/server"
import { internalMutation, mutation, query } from "./_generated/server"
import { eventAccessFor, requireEventAccess } from "./lib/auth"
import {
  discordInstallUrl,
  discordText,
  discordTime,
  isDiscordManager,
} from "./lib/discord"
import { siteUrl } from "./lib/email"
import { assignedSubmissionIds } from "./lib/evaluation"
import { primaryFormOf } from "./lib/formQuestions"
import { isFormOpen } from "./lib/formWindow"
import {
  appEventPath,
  eventPath,
  formPath,
  workspaceSlugForEvent,
} from "./lib/publicLinks"
import { hashApiKey } from "./apiKeys"

const LINK_TTL = 10 * 60_000
const DEMO_EMAIL = "organizer@demo.convoke.example"

function configuredApplication(): string | null {
  const id = process.env.DISCORD_APPLICATION_ID ?? ""
  return /^\d{17,20}$/.test(id) &&
    /^[0-9a-f]{64}$/i.test(process.env.DISCORD_PUBLIC_KEY ?? "") &&
    process.env.DISCORD_BOT_TOKEN
    ? id
    : null
}

async function connectionFor(
  ctx: QueryCtx | MutationCtx,
  eventId: Id<"events">
) {
  return ctx.db
    .query("discordConnections")
    .withIndex("by_eventId", (q) => q.eq("eventId", eventId))
    .unique()
}

async function linkFor(ctx: QueryCtx | MutationCtx, eventId: Id<"events">) {
  return ctx.db
    .query("discordLinkCodes")
    .withIndex("by_eventId", (q) => q.eq("eventId", eventId))
    .unique()
}

export const status = query({
  args: { eventId: v.id("events") },
  returns: v.object({
    configured: v.boolean(),
    installUrl: v.union(v.string(), v.null()),
    connected: v.boolean(),
    guildId: v.union(v.string(), v.null()),
    channelId: v.union(v.string(), v.null()),
    demo: v.boolean(),
    canDemo: v.boolean(),
    canManage: v.boolean(),
    linkExpiresAt: v.union(v.number(), v.null()),
    autoAnnounce: v.boolean(),
    syncScheduledEvents: v.boolean(),
    lastSyncedAt: v.union(v.number(), v.null()),
    lastSyncError: v.union(v.string(), v.null()),
  }),
  handler: async (ctx, args) => {
    const { user, member } = await requireEventAccess(ctx, args.eventId)
    const connection = await connectionFor(ctx, args.eventId)
    const link = await linkFor(ctx, args.eventId)
    const canManage = member.role === "owner" || member.role === "admin"
    const canDemo = user.email === DEMO_EMAIL && canManage
    const id = configuredApplication()
    return {
      configured: id !== null && !canDemo,
      installUrl: id && !canDemo ? discordInstallUrl(id) : null,
      connected: connection !== null,
      guildId: connection?.guildId ?? null,
      channelId: connection?.channelId ?? null,
      demo: connection?.demo === true,
      canDemo,
      canManage,
      linkExpiresAt: canManage ? (link?.expiresAt ?? null) : null,
      autoAnnounce: connection?.autoAnnounce === true,
      syncScheduledEvents: connection?.syncScheduledEvents === true,
      lastSyncedAt: connection?.lastSyncedAt ?? null,
      lastSyncError: connection?.lastSyncError ?? null,
    }
  },
})

export const createLink = mutation({
  args: { eventId: v.id("events") },
  returns: v.object({ code: v.string(), expiresAt: v.number() }),
  handler: async (ctx, args) => {
    const { user } = await requireEventAccess(ctx, args.eventId, "admin")
    if (!configuredApplication() || user.email === DEMO_EMAIL)
      throw new ConvexError(
        "Live Discord setup is unavailable for this account."
      )
    if (await connectionFor(ctx, args.eventId))
      throw new ConvexError(
        "Disconnect this event from Discord before linking a new channel."
      )
    const code = crypto.randomUUID().replace(/-/g, "")
    const codeHash = await hashApiKey(code)
    const expiresAt = Date.now() + LINK_TTL
    const existing = await linkFor(ctx, args.eventId)
    if (existing) await ctx.db.delete(existing._id)
    await ctx.db.insert("discordLinkCodes", {
      eventId: args.eventId,
      userId: user.userId,
      codeHash,
      expiresAt,
    })
    return { code, expiresAt }
  },
})

/** A sample connection is available only to the seeded shared demo identity. */
export const connectDemo = mutation({
  args: { eventId: v.id("events") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const { user } = await requireEventAccess(ctx, args.eventId, "admin")
    if (user.email !== DEMO_EMAIL)
      throw new ConvexError(
        "Demo connections are available in the demo account."
      )
    const existing = await connectionFor(ctx, args.eventId)
    if (existing) return null
    const link = await linkFor(ctx, args.eventId)
    if (link) await ctx.db.delete(link._id)
    await ctx.db.insert("discordConnections", {
      eventId: args.eventId,
      guildId: "Demo server",
      channelId: "conference-announcements",
      linkedByDiscordUserId: "demo",
      linkedByUserId: user.userId,
      demo: true,
    })
    return null
  },
})

/** Event deletion and disconnect share the bookkeeping cleanup. Published Discord content stays in Discord. */
export async function deleteDiscordConnection(
  ctx: MutationCtx,
  eventId: Id<"events">
): Promise<void> {
  const link = await linkFor(ctx, eventId)
  if (link) await ctx.db.delete(link._id)
  const connection = await connectionFor(ctx, eventId)
  if (!connection) return
  if ((connection.syncLeaseUntil ?? 0) > Date.now())
    throw new ConvexError(
      "Discord synchronization is running. Try again in a moment."
    )
  for await (const mapping of ctx.db
    .query("discordScheduledEvents")
    .withIndex("by_connectionId", (q) =>
      q.eq("connectionId", connection._id)
    )) {
    await ctx.db.delete(mapping._id)
  }
  await ctx.db.delete(connection._id)
}

export const disconnect = mutation({
  args: { eventId: v.id("events") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireEventAccess(ctx, args.eventId, "admin")
    await deleteDiscordConnection(ctx, args.eventId)
    return null
  },
})

const buttonValidator = v.object({ label: v.string(), url: v.string() })
const replyValidator = v.object({
  content: v.string(),
  ephemeral: v.boolean(),
  buttons: v.array(buttonValidator),
})

type Reply = {
  content: string
  ephemeral: boolean
  buttons: Array<{ label: string; url: string }>
}
function reply(
  content: string,
  ephemeral = true,
  buttons: Reply["buttons"] = []
): Reply {
  return { content: content.slice(0, 1900), ephemeral, buttons }
}

/** Called only after signature verification at the Discord HTTP ingress. */
export const command = internalMutation({
  args: {
    command: v.union(
      v.literal("connect"),
      v.literal("cfp"),
      v.literal("agenda"),
      v.literal("publish"),
      v.literal("status")
    ),
    interactionId: v.string(),
    guildId: v.string(),
    channelId: v.string(),
    discordUserId: v.string(),
    permissions: v.string(),
    code: v.optional(v.string()),
  },
  returns: replyValidator,
  handler: async (ctx, args): Promise<Reply> => {
    const now = Date.now()
    const seen = await ctx.db
      .query("discordInteractions")
      .withIndex("by_interactionId", (q) =>
        q.eq("interactionId", args.interactionId)
      )
      .unique()
    if (seen) return reply("This command was already processed.")
    // A receipt outlives the full possible signature validity window even if
    // the signed timestamp was slightly ahead of the server's clock.
    const expired = await ctx.db
      .query("discordInteractions")
      .withIndex("by_receivedAt", (q) => q.lt("receivedAt", now - 11 * 60_000))
      .take(50)
    for (const receipt of expired) await ctx.db.delete(receipt._id)
    await ctx.db.insert("discordInteractions", {
      interactionId: args.interactionId,
      receivedAt: now,
    })
    const channelConnection = await ctx.db
      .query("discordConnections")
      .withIndex("by_guildId_channelId", (q) =>
        q.eq("guildId", args.guildId).eq("channelId", args.channelId)
      )
      .unique()
    if (args.command === "connect") {
      if (!isDiscordManager(args.permissions))
        return reply("You need Manage Server permission to connect Convoke.")
      if (channelConnection)
        return reply(
          "This channel already has a Convoke event. Disconnect it in Convoke settings first."
        )
      if (!args.code || !/^[a-f0-9]{32}$/.test(args.code))
        return reply(
          "This connection code is invalid or expired. Generate a new one in Convoke settings."
        )
      const codeHash = await hashApiKey(args.code)
      const link = await ctx.db
        .query("discordLinkCodes")
        .withIndex("by_codeHash", (q) => q.eq("codeHash", codeHash))
        .unique()
      if (!link || link.expiresAt <= Date.now())
        return reply(
          "This connection code is invalid or expired. Generate a new one in Convoke settings."
        )
      // Recheck the administrator's Convoke membership at consumption time so
      // a code issued before revocation cannot establish a persistent grant.
      let event
      try {
        event = (await eventAccessFor(ctx, link.userId, link.eventId, "admin"))
          .event
      } catch {
        return reply(
          "This connection code is invalid or expired. Generate a new one in Convoke settings."
        )
      }
      if (await connectionFor(ctx, link.eventId))
        return reply("That Convoke event is already linked to a channel.")
      await ctx.db.insert("discordConnections", {
        eventId: event._id,
        guildId: args.guildId,
        channelId: args.channelId,
        linkedByDiscordUserId: args.discordUserId,
        linkedByUserId: link.userId,
      })
      await ctx.db.delete(link._id)
      return reply(
        `Connected this channel to **${discordText(event.name)}**. Use /convoke cfp to invite speakers, /convoke agenda to view the program, and /convoke publish to announce it.`
      )
    }
    if (!channelConnection || channelConnection.demo)
      return reply(
        "This channel isn't connected to a Convoke event yet. Ask your organizer to connect it in Event settings → Integrations."
      )
    const event = await ctx.db.get(channelConnection.eventId)
    if (!event) return reply("This Convoke event is no longer available.")
    if (args.command !== "agenda") {
      // Guild administrators are not automatically Convoke organizers. Only
      // the linked Discord identity can access organizer commands, and its
      // Convoke administrator grant must still hold today.
      if (
        channelConnection.linkedByDiscordUserId !== args.discordUserId ||
        !isDiscordManager(args.permissions)
      )
        return reply(
          "Only the Discord administrator who linked this event can run this command."
        )
      try {
        await eventAccessFor(
          ctx,
          channelConnection.linkedByUserId,
          event._id,
          "admin"
        )
      } catch {
        return reply(
          "The linked organizer no longer has permission in Convoke. Ask a current event administrator to reconnect this channel."
        )
      }
    }
    const workspaceSlug = await workspaceSlugForEvent(ctx, event)
    const eventUrl = `${siteUrl()}${eventPath(workspaceSlug, event.slug)}`
    const eventButton = {
      label: "View event",
      url: `${eventUrl}?utm_source=discord`,
    }
    const title = discordText(event.name)
    if (args.command === "cfp") {
      const forms = await ctx.db
        .query("forms")
        .withIndex("by_eventId", (q) => q.eq("eventId", event._id))
        .take(100)
      const form = primaryFormOf(
        forms.filter((candidate) => isFormOpen(candidate).open)
      )
      if (!form)
        return reply(
          "No open call for speakers is available. Open a submission form in Convoke first."
        )
      const tracks = await ctx.db
        .query("tracks")
        .withIndex("by_eventId", (q) => q.eq("eventId", event._id))
        .take(12)
      const details = [
        `**Call for speakers — ${title}**`,
        discordText(form.externalTitle),
        form.closeAt === undefined
          ? "Submissions are open."
          : `Submit by ${discordTime(form.closeAt, "F")}.`,
        ...(tracks.length > 0
          ? [
              `Tracks: ${tracks.map((track) => discordText(track.name, 60)).join(", ")}`,
            ]
          : []),
      ]
      return reply(details.join("\n"), false, [
        {
          label: "Submit a talk",
          url: `${siteUrl()}${formPath(workspaceSlug, event.slug, form.slug)}?utm_source=discord`,
        },
        eventButton,
      ])
    }
    if (args.command === "status") {
      const cap = 2_000
      const rows = await ctx.db
        .query("submissions")
        .withIndex("by_eventId", (q) => q.eq("eventId", event._id))
        .take(cap + 1)
      const active = rows
        .slice(0, cap)
        .filter((row) => row.deletedAt === undefined && row.status !== "draft")
      const pending = active.filter((row) =>
        ["pending", "accept_queue", "decline_queue"].includes(row.status)
      ).length
      const accepted = active.filter((row) => row.status === "accepted").length
      const plans = await ctx.db
        .query("evaluationPlans")
        .withIndex("by_eventId", (q) => q.eq("eventId", event._id))
        .take(51)
      let reviewsCompleted = 0
      let reviewsAssigned = 0
      let reviewRowsRemaining = 2_000
      let reviewsTruncated = plans.length > 50
      for (const plan of plans.slice(0, 50)) {
        if (reviewRowsRemaining <= 0) {
          reviewsTruncated = true
          break
        }
        const evaluators = await ctx.db
          .query("evaluators")
          .withIndex("by_planId", (q) => q.eq("planId", plan._id))
          .take(reviewRowsRemaining + 1)
        if (evaluators.length > reviewRowsRemaining) {
          reviewsTruncated = true
          break
        }
        reviewRowsRemaining -= evaluators.length
        const evaluations = await ctx.db
          .query("evaluations")
          .withIndex("by_planId", (q) => q.eq("planId", plan._id))
          .take(reviewRowsRemaining + 1)
        if (evaluations.length > reviewRowsRemaining) {
          reviewsTruncated = true
          break
        }
        reviewRowsRemaining -= evaluations.length
        reviewsAssigned += evaluators.reduce(
          (total, evaluator) =>
            total + assignedSubmissionIds(evaluator, plan).length,
          0
        )
        reviewsCompleted += evaluations.filter(
          (evaluation) => evaluation.completedAt !== undefined
        ).length
      }
      const reviewProgress = reviewsTruncated
        ? "Review progress: Open Convoke for complete totals."
        : `Reviews completed: ${reviewsCompleted} / ${reviewsAssigned}`
      return reply(
        [
          `**${title} — Organizer status**`,
          `Submissions: ${active.length} · Awaiting decision: ${pending} · Accepted: ${accepted}`,
          reviewProgress,
          `Agenda: ${event.agendaPublishedAt === undefined ? "Draft" : "Published"}`,
          ...(rows.length > cap ? ["Showing the first 2,000 records."] : []),
        ].join("\n"),
        true,
        [
          {
            label: "Open organizer dashboard",
            url: `${siteUrl()}${appEventPath(workspaceSlug, event.slug)}`,
          },
        ]
      )
    }
    if (event.agendaPublishedAt === undefined)
      return reply(
        "The program is not published yet. Publish the agenda in Convoke to share it here.",
        true,
        [eventButton]
      )
    if (args.command === "publish")
      return reply(
        `**The program for ${title} is published!**\nExplore the schedule and plan which sessions to attend.`,
        false,
        [eventButton]
      )
    const sessions = await ctx.db
      .query("submissions")
      .withIndex("by_eventId_and_status", (q) =>
        q.eq("eventId", event._id).eq("status", "accepted")
      )
      .take(1_000)
    const upcoming = sessions
      .filter(
        (session) =>
          session.deletedAt === undefined &&
          session.publicVisible !== false &&
          session.startsAt !== undefined &&
          session.startsAt + (session.durationMinutes ?? 0) * 60_000 >= now
      )
      .sort((a, b) => (a.startsAt ?? 0) - (b.startsAt ?? 0))
      .slice(0, 8)
    const lines = upcoming.map(
      (session) =>
        `${discordTime(session.startsAt ?? 0)} · ${discordText(session.title)}`
    )
    return reply(
      [
        `**${title} — Upcoming sessions**`,
        ...lines,
        ...(lines.length === 0 ? ["No upcoming sessions are scheduled."] : []),
      ].join("\n"),
      true,
      [eventButton]
    )
  },
})
