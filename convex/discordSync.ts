import { ConvexError, v } from "convex/values"
import { internal } from "./_generated/api"
import type { Doc, Id } from "./_generated/dataModel"
import {
  action,
  internalAction,
  internalMutation,
  internalQuery,
  mutation,
} from "./_generated/server"
import type { ActionCtx, MutationCtx } from "./_generated/server"
import { randomToken, requireEventAccess } from "./lib/auth"
import { siteUrl } from "./lib/email"
import { primaryFormOf } from "./lib/formQuestions"
import { formWindow } from "./lib/formWindow"
import { eventPath, formPath, workspaceSlugForEvent } from "./lib/publicLinks"
import {
  announcementFor,
  fingerprint,
  managedSessionId,
  matchesScheduledEvent,
  scheduledEventFor,
} from "./lib/discordSync"
import type {
  AnnouncementKind,
  DiscordProgram,
  RemoteScheduledEvent,
} from "./lib/discordSync"

const LEASE_MS = 15 * 60_000
const MAX_PUBLIC_ROWS = 4_000
const MAX_GUILD_EVENTS = 100
const announcementKind = v.union(v.literal("cfp"), v.literal("agenda"))
const leaseFields = {
  connectionId: v.id("discordConnections"),
  leaseToken: v.string(),
}
const mappingFields = {
  submissionId: v.id("submissions"),
  discordId: v.string(),
  fingerprint: v.string(),
}
const resultValidator = v.object({
  synced: v.number(),
  removed: v.number(),
  announced: v.boolean(),
  message: v.optional(v.string()),
  error: v.optional(v.string()),
  previewUrl: v.optional(v.string()),
})
type SyncResult = {
  synced: number
  removed: number
  announced: boolean
  message?: string
  error?: string
  previewUrl?: string
}
type Lease = { connectionId: Id<"discordConnections">; leaseToken: string }
type Snapshot = {
  connection: {
    guildId: string
    channelId: string
    demo: boolean
    autoAnnounce: boolean
    syncScheduledEvents: boolean
    cfpFingerprint?: string
    cfpMessageId?: string
    agendaFingerprint?: string
    agendaMessageId?: string
  }
  program: DiscordProgram
  mappings: Array<{
    submissionId: Id<"submissions">
    discordId: string
    fingerprint: string
  }>
}

async function leasedConnection(
  ctx: MutationCtx,
  lease: Lease
): Promise<Doc<"discordConnections">> {
  const row = await ctx.db.get(lease.connectionId)
  if (
    !row ||
    row.syncLeaseToken !== lease.leaseToken ||
    (row.syncLeaseUntil ?? 0) <= Date.now()
  ) {
    throw new ConvexError("This Discord sync is no longer active.")
  }
  return row
}

/** Coalesce agenda/form writes and request one fresh pass if a sync is already running. */
export async function scheduleDiscordSync(
  ctx: MutationCtx,
  eventId: Id<"events">
) {
  const connection = await ctx.db
    .query("discordConnections")
    .withIndex("by_eventId", (q) => q.eq("eventId", eventId))
    .unique()
  if (
    !connection ||
    connection.demo ||
    connection.syncQueued ||
    (!connection.autoAnnounce && !connection.syncScheduledEvents)
  )
    return
  await ctx.db.patch(connection._id, { syncQueued: true })
  if ((connection.syncLeaseUntil ?? 0) <= Date.now()) {
    await ctx.scheduler.runAfter(2_000, internal.discordSync.syncConnection, {
      eventId,
    })
  }
}

export const updateSettings = mutation({
  args: {
    eventId: v.id("events"),
    autoAnnounce: v.boolean(),
    syncScheduledEvents: v.boolean(),
  },
  returns: v.null(),
  handler: async (ctx, { eventId, ...settings }) => {
    await requireEventAccess(ctx, eventId, "admin")
    const connection = await ctx.db
      .query("discordConnections")
      .withIndex("by_eventId", (q) => q.eq("eventId", eventId))
      .unique()
    if (!connection) throw new ConvexError("Connect Discord first.")
    if ((connection.syncLeaseUntil ?? 0) > Date.now())
      throw new ConvexError("Discord is syncing. Try again shortly.")
    await ctx.db.patch(connection._id, { ...settings, syncQueued: false })
    if (
      !connection.demo &&
      (settings.autoAnnounce || settings.syncScheduledEvents)
    ) {
      await scheduleDiscordSync(ctx, eventId)
    }
    return null
  },
})

/** One worker per connection, across manual syncs and recurring sweeps. */
export const claim = internalMutation({
  args: { eventId: v.id("events"), manual: v.boolean() },
  returns: v.union(v.null(), v.object(leaseFields)),
  handler: async (ctx, { eventId, manual }) => {
    if (manual) await requireEventAccess(ctx, eventId, "admin")
    const connection = await ctx.db
      .query("discordConnections")
      .withIndex("by_eventId", (q) => q.eq("eventId", eventId))
      .unique()
    if (!connection) {
      if (manual) throw new ConvexError("Connect Discord first.")
      return null
    }
    if ((connection.syncLeaseUntil ?? 0) > Date.now()) {
      if (manual)
        throw new ConvexError("Discord is already syncing. Try again shortly.")
      return null
    }
    if (
      !manual &&
      (connection.demo ||
        (!connection.autoAnnounce && !connection.syncScheduledEvents))
    )
      return null
    const leaseToken = randomToken()
    await ctx.db.patch(connection._id, {
      syncLeaseToken: leaseToken,
      syncLeaseUntil: Date.now() + LEASE_MS,
      syncQueued: manual && connection.syncQueued === true,
    })
    return { connectionId: connection._id, leaseToken }
  },
})

/** Only the same public-visible accepted sessions as publicData are projected. */
export const snapshot = internalQuery({
  args: { ...leaseFields, now: v.number() },
  returns: v.union(
    v.null(),
    v.object({
      connection: v.object({
        guildId: v.string(),
        channelId: v.string(),
        demo: v.boolean(),
        autoAnnounce: v.boolean(),
        syncScheduledEvents: v.boolean(),
        cfpFingerprint: v.optional(v.string()),
        cfpMessageId: v.optional(v.string()),
        agendaFingerprint: v.optional(v.string()),
        agendaMessageId: v.optional(v.string()),
      }),
      program: v.object({
        eventId: v.id("events"),
        name: v.string(),
        timezone: v.string(),
        eventUrl: v.string(),
        venue: v.optional(v.string()),
        published: v.boolean(),
        form: v.union(
          v.null(),
          v.object({
            title: v.string(),
            url: v.string(),
            open: v.boolean(),
            closeAt: v.optional(v.number()),
            tracks: v.array(v.string()),
          })
        ),
        sessions: v.array(
          v.object({
            id: v.id("submissions"),
            title: v.string(),
            startsAt: v.optional(v.number()),
            durationMinutes: v.optional(v.number()),
            room: v.optional(v.string()),
          })
        ),
      }),
      mappings: v.array(v.object(mappingFields)),
    })
  ),
  handler: async (ctx, args): Promise<Snapshot | null> => {
    const connection = await ctx.db.get(args.connectionId)
    if (!connection || connection.syncLeaseToken !== args.leaseToken)
      return null
    const event = await ctx.db.get(connection.eventId)
    if (!event) return null
    const workspace = await workspaceSlugForEvent(ctx, event)
    const base = siteUrl()
    const forms = await ctx.db
      .query("forms")
      .withIndex("by_eventId", (q) => q.eq("eventId", event._id))
      .take(1_000)
    const primary =
      primaryFormOf(forms.filter((form) => formWindow(form, args.now).open)) ??
      primaryFormOf(forms)
    const published = event.agendaPublishedAt !== undefined
    const sessions: DiscordProgram["sessions"] = []
    if (published) {
      const submissions = await ctx.db
        .query("submissions")
        .withIndex("by_eventId_and_status", (q) =>
          q.eq("eventId", event._id).eq("status", "accepted")
        )
        .take(MAX_PUBLIC_ROWS)
      const rooms = await ctx.db
        .query("rooms")
        .withIndex("by_eventId", (q) => q.eq("eventId", event._id))
        .take(MAX_PUBLIC_ROWS)
      const roomNames = new Map(rooms.map((room) => [room._id, room.name]))
      for (const session of submissions) {
        if (session.deletedAt !== undefined || session.publicVisible === false)
          continue
        sessions.push({
          id: session._id,
          title: session.title,
          startsAt: session.startsAt,
          durationMinutes: session.durationMinutes,
          room: session.roomId ? roomNames.get(session.roomId) : undefined,
        })
      }
      sessions.sort(
        (a, b) =>
          (a.startsAt ?? Infinity) - (b.startsAt ?? Infinity) ||
          a.id.localeCompare(b.id)
      )
    }
    const mappings = await ctx.db
      .query("discordScheduledEvents")
      .withIndex("by_connectionId", (q) => q.eq("connectionId", connection._id))
      .take(MAX_GUILD_EVENTS + 1)
    return {
      connection: {
        guildId: connection.guildId,
        channelId: connection.channelId,
        demo: connection.demo === true,
        autoAnnounce: connection.autoAnnounce === true,
        syncScheduledEvents: connection.syncScheduledEvents === true,
        cfpFingerprint: connection.cfpFingerprint,
        cfpMessageId: connection.cfpMessageId,
        agendaFingerprint: connection.agendaFingerprint,
        agendaMessageId: connection.agendaMessageId,
      },
      program: {
        eventId: event._id,
        name: event.name,
        timezone: event.timezone,
        venue: event.venue,
        published,
        eventUrl: `${base}${eventPath(workspace, event.slug)}`,
        form: primary
          ? {
              title: primary.externalTitle,
              url: `${base}${formPath(workspace, event.slug, primary.slug)}`,
              open: formWindow(primary, args.now).open,
              closeAt: primary.closeAt,
              tracks:
                primary.questions.find(
                  (question) => question.isTrackQuestion && question.enabled
                )?.options ?? [],
            }
          : null,
        sessions,
      },
      mappings: mappings.map(
        ({ submissionId, discordId, fingerprint: hash }) => ({
          submissionId,
          discordId,
          fingerprint: hash,
        })
      ),
    }
  },
})

export const rememberAnnouncement = internalMutation({
  args: {
    ...leaseFields,
    kind: announcementKind,
    messageId: v.string(),
    fingerprint: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const connection = await leasedConnection(ctx, args)
    await ctx.db.patch(
      connection._id,
      args.kind === "cfp"
        ? { cfpFingerprint: args.fingerprint, cfpMessageId: args.messageId }
        : {
            agendaFingerprint: args.fingerprint,
            agendaMessageId: args.messageId,
          }
    )
    return null
  },
})

export const rememberScheduledEvent = internalMutation({
  args: { ...leaseFields, ...mappingFields },
  returns: v.null(),
  handler: async (ctx, args) => {
    await leasedConnection(ctx, args)
    const existing = await ctx.db
      .query("discordScheduledEvents")
      .withIndex("by_connectionId_submissionId", (q) =>
        q
          .eq("connectionId", args.connectionId)
          .eq("submissionId", args.submissionId)
      )
      .unique()
    const fields = { discordId: args.discordId, fingerprint: args.fingerprint }
    if (existing) await ctx.db.patch(existing._id, fields)
    else
      await ctx.db.insert("discordScheduledEvents", {
        connectionId: args.connectionId,
        submissionId: args.submissionId,
        ...fields,
      })
    return null
  },
})

export const forgetScheduledEvent = internalMutation({
  args: { ...leaseFields, submissionId: v.id("submissions") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await leasedConnection(ctx, args)
    const existing = await ctx.db
      .query("discordScheduledEvents")
      .withIndex("by_connectionId_submissionId", (q) =>
        q
          .eq("connectionId", args.connectionId)
          .eq("submissionId", args.submissionId)
      )
      .unique()
    if (existing) await ctx.db.delete(existing._id)
    return null
  },
})

export const finish = internalMutation({
  args: {
    ...leaseFields,
    error: v.optional(v.string()),
    retryAfterMs: v.optional(v.number()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const connection = await ctx.db.get(args.connectionId)
    if (!connection || connection.syncLeaseToken !== args.leaseToken)
      return null
    if (
      (connection.syncQueued || args.retryAfterMs !== undefined) &&
      (connection.autoAnnounce || connection.syncScheduledEvents)
    ) {
      await ctx.scheduler.runAfter(
        args.retryAfterMs ?? 2_000,
        internal.discordSync.syncConnection,
        {
          eventId: connection.eventId,
        }
      )
    }
    await ctx.db.patch(connection._id, {
      syncLeaseUntil: undefined,
      syncLeaseToken: undefined,
      syncQueued: connection.syncQueued || args.retryAfterMs !== undefined,
      lastSyncError: args.error,
      ...(args.error ? {} : { lastSyncedAt: Date.now() }),
    })
    return null
  },
})

class DiscordSyncError extends Error {
  constructor(
    message: string,
    readonly retryAfterMs?: number
  ) {
    super(message)
  }
}

/** Discord API results are private; errors exposed in settings never include raw responses or credentials. */
async function discordRequest<T>(
  token: string,
  path: string,
  method = "GET",
  body?: unknown,
  acceptMissing = false
): Promise<T | null> {
  let response: Response
  try {
    response = await fetch(`https://discord.com/api/v10${path}`, {
      method,
      headers: {
        Authorization: `Bot ${token}`,
        "Content-Type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new DiscordSyncError(
      "Discord could not be reached. Try again shortly."
    )
  }
  if (response.status === 404 && acceptMissing) return null
  if (response.status === 401)
    throw new DiscordSyncError(
      "The Discord bot token is invalid. Contact your Convoke administrator."
    )
  if (response.status === 403 || response.status === 404)
    throw new DiscordSyncError(
      "Discord denied access. Check that Convoke is still installed and has permission to post messages and manage its scheduled events."
    )
  if (response.status === 429) {
    const seconds = Number(response.headers.get("retry-after") ?? "5")
    const retryAfterMs = Number.isFinite(seconds)
      ? Math.max(1_000, Math.min(60_000, seconds * 1000 + 500))
      : 5_000
    throw new DiscordSyncError(
      "Discord rate-limited this sync. Try again shortly.",
      retryAfterMs
    )
  }
  if (!response.ok)
    throw new DiscordSyncError(
      `Discord rejected the request (${response.status}). Check the connected channel and scheduled events.`
    )
  if (response.status === 204) return null
  return (await response.json()) as T
}

type RemoteMessage = {
  id: string
  author?: { id: string }
  embeds?: Array<{ url?: string }>
}

async function syncAnnouncement(
  ctx: ActionCtx,
  lease: Lease,
  data: Snapshot,
  kind: AnnouncementKind,
  explicit: boolean,
  token: string,
  botId: string
): Promise<boolean> {
  const { program, connection } = data
  const previousHash =
    kind === "cfp" ? connection.cfpFingerprint : connection.agendaFingerprint
  const previousMessageId =
    kind === "cfp" ? connection.cfpMessageId : connection.agendaMessageId
  const announcement = await announcementFor(program, kind, !!previousHash)
  if (!announcement.available && explicit)
    throw new DiscordSyncError(
      kind === "cfp"
        ? "Open the call for speakers before announcing it."
        : "Publish the agenda in Convoke before announcing it."
    )
  if (!announcement.available && !previousHash) return false
  const messagePath = `/channels/${connection.channelId}/messages`
  if (announcement.hash === previousHash) {
    if (!explicit) return false
    if (
      previousMessageId &&
      (await discordRequest<RemoteMessage>(
        token,
        `${messagePath}/${previousMessageId}`,
        "GET",
        undefined,
        true
      ))
    )
      return false
  }
  // If the HTTP request succeeded immediately before a crash or a failed DB
  // write, recover its receipt by looking for the same version from our bot.
  const recent = await discordRequest<RemoteMessage[]>(
    token,
    `${messagePath}?limit=100${previousMessageId ? `&after=${previousMessageId}` : ""}`
  )
  const recovered = recent?.find(
    (message) =>
      message.author?.id === botId &&
      message.embeds?.some((embed) => embed.url === announcement.url)
  )
  const nonce = (
    await fingerprint([
      lease.connectionId,
      kind,
      announcement.hash,
      previousMessageId,
    ])
  ).slice(0, 24)
  const message =
    recovered ??
    (await discordRequest<RemoteMessage>(token, messagePath, "POST", {
      ...announcement.payload,
      nonce,
      enforce_nonce: true,
    }))
  if (!message?.id)
    throw new DiscordSyncError("Discord did not return a message receipt.")
  await ctx.runMutation(internal.discordSync.rememberAnnouncement, {
    ...lease,
    kind,
    messageId: message.id,
    fingerprint: announcement.hash,
  })
  return true
}

/** Reconcile all managed upcoming events, preserving unrelated Discord events and event interests. */
async function syncNativeEvents(
  ctx: ActionCtx,
  lease: Lease,
  data: Snapshot,
  token: string,
  botId: string,
  result: SyncResult
) {
  const { connection, program, mappings } = data
  const path = `/guilds/${connection.guildId}/scheduled-events`
  const remote =
    (await discordRequest<RemoteScheduledEvent[]>(token, path)) ?? []
  const remoteById = new Map(remote.map((event) => [event.id, event]))
  const mappingsBySession = new Map(
    mappings.map((mapping) => [mapping.submissionId, mapping])
  )
  const desired = new Map(
    program.sessions.flatMap((session) => {
      const payload = scheduledEventFor(program, session)
      return payload ? [[session.id, payload] as const] : []
    })
  )
  let slots =
    MAX_GUILD_EVENTS -
    remote.filter((event) => event.status === 1 || event.status === 2).length
  const now = Date.now()

  for (const mapping of mappings) {
    const event = remoteById.get(mapping.discordId)
    const payload = desired.get(mapping.submissionId)
    // Discord retains an RSVP and history on a completed event. A still-public
    // event which has started is left alone as Discord controls its lifecycle.
    const stillUpcoming =
      payload && Date.parse(payload.scheduled_start_time) > now
    const staleFuture =
      payload &&
      event?.status === 1 &&
      !stillUpcoming &&
      Date.parse(event.scheduled_start_time) > now
    const rescheduledActive = event?.status === 2 && stillUpcoming
    if (
      payload &&
      event &&
      (event.status === 1 || event.status === 2) &&
      !staleFuture &&
      !rescheduledActive
    )
      continue
    if (
      (!payload || staleFuture || rescheduledActive) &&
      event &&
      (event.status === 1 || event.status === 2) &&
      event.creator_id === botId
    ) {
      await discordRequest(
        token,
        `${path}/${event.id}`,
        "DELETE",
        undefined,
        true
      )
      remoteById.delete(event.id)
      slots++
      result.removed++
    }
    await ctx.runMutation(internal.discordSync.forgetScheduledEvent, {
      ...lease,
      submissionId: mapping.submissionId,
    })
    mappingsBySession.delete(mapping.submissionId)
  }

  // Recover orphaned creations too: an unpublish may arrive after Discord
  // accepted a creation but before the worker persisted its receipt.
  for (const event of remoteById.values()) {
    if (event.status !== 1 && event.status !== 2) continue
    const sessionId = managedSessionId(event, program.eventId, botId)
    if (!sessionId) continue
    const id = sessionId as Id<"submissions">
    const payload = desired.get(id)
    const mapping = mappingsBySession.get(id)
    const outdated =
      !payload ||
      (Date.parse(payload.scheduled_start_time) <= now &&
        event.status === 1 &&
        Date.parse(event.scheduled_start_time) > now)
    const duplicate =
      mapping &&
      mapping.discordId !== event.id &&
      remoteById.has(mapping.discordId)
    if (!outdated && !duplicate) continue
    await discordRequest(
      token,
      `${path}/${event.id}`,
      "DELETE",
      undefined,
      true
    )
    remoteById.delete(event.id)
    slots++
    result.removed++
  }

  let capacitySkipped = 0
  for (const [submissionId, payload] of desired) {
    if (Date.parse(payload.scheduled_start_time) <= now) continue
    const mapping = mappingsBySession.get(submissionId)
    // Re-adopt a bot-owned native event if creation succeeded before its receipt
    // was saved. This also repairs an event after disconnecting/reconnecting.
    let event = mapping ? remoteById.get(mapping.discordId) : undefined
    if (!event || event.creator_id !== botId) {
      event = remote.find(
        (candidate) =>
          remoteById.has(candidate.id) &&
          (candidate.status === 1 || candidate.status === 2) &&
          managedSessionId(candidate, program.eventId, botId) === submissionId
      )
    }
    const hash = await fingerprint(payload)
    if (event?.status === 2) continue
    if (!event && slots <= 0) {
      capacitySkipped++
      continue
    }
    if (!event || !matchesScheduledEvent(event, payload)) {
      const created = await discordRequest<RemoteScheduledEvent>(
        token,
        event ? `${path}/${event.id}` : path,
        event ? "PATCH" : "POST",
        payload
      )
      if (!created?.id)
        throw new DiscordSyncError(
          "Discord did not return a scheduled event receipt."
        )
      if (!event) slots--
      event = created
      result.synced++
    }
    if (mapping?.discordId !== event.id || mapping.fingerprint !== hash) {
      await ctx.runMutation(internal.discordSync.rememberScheduledEvent, {
        ...lease,
        submissionId,
        discordId: event.id,
        fingerprint: hash,
      })
    }
  }
  if (capacitySkipped)
    throw new DiscordSyncError(
      `${capacitySkipped} upcoming session${capacitySkipped === 1 ? "" : "s"} could not fit. Discord allows 100 scheduled or active events per server.`
    )
}

function syncErrorMessage(error: unknown) {
  return error instanceof DiscordSyncError
    ? error.message
    : "Discord sync was interrupted. Try again shortly."
}

async function runSync(
  ctx: ActionCtx,
  eventId: Id<"events">,
  manual: boolean,
  announce?: AnnouncementKind
): Promise<SyncResult> {
  const result: SyncResult = { synced: 0, removed: 0, announced: false }
  let retryAfterMs: number | undefined
  const lease: Lease | null = await ctx.runMutation(
    internal.discordSync.claim,
    { eventId, manual }
  )
  if (!lease) return result
  try {
    const data: Snapshot | null = await ctx.runQuery(
      internal.discordSync.snapshot,
      { ...lease, now: Date.now() }
    )
    if (!data)
      throw new DiscordSyncError("The Discord connection no longer exists.")
    if (data.connection.demo) {
      const program = data.program
      if (announce && !(await announcementFor(program, announce)).available)
        throw new DiscordSyncError(
          announce === "cfp"
            ? "Open the call for speakers before announcing it."
            : "Publish the agenda in Convoke before announcing it."
        )
      if (announce) {
        const preview = await announcementFor(program, announce)
        const embed = preview.payload.embeds[0]
        const description = embed.description.replace(
          /<t:(\d+):F>/g,
          (_match, seconds: string) => {
            const date = new Date(Number(seconds) * 1000)
            try {
              return new Intl.DateTimeFormat("en-US", {
                timeZone: program.timezone,
                dateStyle: "medium",
                timeStyle: "short",
              }).format(date)
            } catch {
              return date.toISOString()
            }
          }
        )
        result.message = `${embed.title}\n${description}`
        result.previewUrl =
          announce === "cfp" ? program.form?.url : program.eventUrl
      } else {
        const scheduled = program.sessions.flatMap((session) => {
          const payload = scheduledEventFor(program, session)
          return payload ? [payload] : []
        })
        const upcoming = scheduled.filter(
          (session) => Date.parse(session.scheduled_start_time) > Date.now()
        )
        const example = upcoming.at(0) ?? scheduled.at(0)
        const details = example
          ? `\n${upcoming.length ? "Example upcoming event" : "Example from the published schedule"}: ${example.name}\n${new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: program.timezone }).format(new Date(example.scheduled_start_time))} · ${example.entity_metadata.location}`
          : ""
        result.message = `${upcoming.length} upcoming public session${upcoming.length === 1 ? "" : "s"} eligible for Discord events. ${scheduled.length} published scheduled session${scheduled.length === 1 ? "" : "s"} in total.${details}\nDemo preview only. Nothing was sent to Discord.`
      }
    } else {
      const token = process.env.DISCORD_BOT_TOKEN
      const botId = process.env.DISCORD_APPLICATION_ID
      if (!token || !botId)
        throw new DiscordSyncError(
          "Discord is not configured on this Convoke deployment."
        )
      // Explicit sharing takes priority over a routine reconciliation. A repeat
      // click on the same version is a no-op, preventing accidental channel spam.
      const kinds: AnnouncementKind[] = announce
        ? [announce]
        : data.connection.autoAnnounce
          ? ["cfp", "agenda"]
          : []
      const errors: string[] = []
      if (!announce && data.connection.syncScheduledEvents) {
        try {
          await syncNativeEvents(ctx, lease, data, token, botId, result)
        } catch (error) {
          errors.push(syncErrorMessage(error))
          if (error instanceof DiscordSyncError && error.retryAfterMs)
            retryAfterMs = Math.max(retryAfterMs ?? 0, error.retryAfterMs)
        }
      }
      for (const kind of kinds) {
        try {
          result.announced =
            (await syncAnnouncement(
              ctx,
              lease,
              data,
              kind,
              kind === announce,
              token,
              botId
            )) || result.announced
        } catch (error) {
          errors.push(syncErrorMessage(error))
          if (error instanceof DiscordSyncError && error.retryAfterMs)
            retryAfterMs = Math.max(retryAfterMs ?? 0, error.retryAfterMs)
        }
      }
      if (errors.length) result.error = [...new Set(errors)].join(" ")
      result.message =
        result.error ??
        (announce
          ? result.announced
            ? "Announcement shared in Discord."
            : "This version is already shared in Discord."
          : "Discord sync completed.")
    }
  } catch (error) {
    result.error = syncErrorMessage(error)
    result.message = result.error
  } finally {
    await ctx.runMutation(internal.discordSync.finish, {
      ...lease,
      error: result.error,
      retryAfterMs: announce ? undefined : retryAfterMs,
    })
  }
  return result
}

export const syncNow = action({
  args: { eventId: v.id("events"), announce: v.optional(announcementKind) },
  returns: resultValidator,
  handler: async (ctx, { eventId, announce }): Promise<SyncResult> =>
    await runSync(ctx, eventId, true, announce),
})

export const syncConnection = internalAction({
  args: { eventId: v.id("events") },
  returns: resultValidator,
  handler: async (ctx, { eventId }): Promise<SyncResult> =>
    await runSync(ctx, eventId, false),
})

/** Every connection is reached, including deployments with many workspaces. */
export const sweep = internalMutation({
  args: { cursor: v.optional(v.string()) },
  returns: v.null(),
  handler: async (ctx, { cursor }) => {
    const batch = await ctx.db
      .query("discordConnections")
      .paginate({ cursor: cursor ?? null, numItems: 25 })
    let offset = 0
    for (const connection of batch.page) {
      if (
        connection.demo ||
        (!connection.autoAnnounce && !connection.syncScheduledEvents)
      )
        continue
      await ctx.scheduler.runAfter(
        offset * 1_000,
        internal.discordSync.syncConnection,
        { eventId: connection.eventId }
      )
      offset++
    }
    if (!batch.isDone)
      await ctx.scheduler.runAfter(25_000, internal.discordSync.sweep, {
        cursor: batch.continueCursor,
      })
    return null
  },
})
