import type { Id } from "../_generated/dataModel"

export type DiscordSession = {
  id: Id<"submissions">
  title: string
  startsAt?: number
  durationMinutes?: number
  room?: string
}

export type DiscordProgram = {
  eventId: Id<"events">
  name: string
  timezone: string
  eventUrl: string
  venue?: string
  published: boolean
  form: {
    title: string
    url: string
    open: boolean
    closeAt?: number
    tracks: string[]
  } | null
  sessions: DiscordSession[]
}

export type AnnouncementKind = "cfp" | "agenda"

export function truncate(value: string, limit: number): string {
  return value.slice(0, limit).replace(/[\uD800-\uDBFF]$/, "")
}

export async function fingerprint(value: unknown): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(value))
  const digest = await crypto.subtle.digest("SHA-256", bytes)
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("")
}

const timestamp = (ms: number) => `<t:${Math.floor(ms / 1000)}:F>`

/** The URL identifies a distinct version of a public announcement for retry recovery. */
export async function announcementFor(
  program: DiscordProgram,
  kind: AnnouncementKind,
  update = false
) {
  const { form, name, eventUrl, published, sessions } = program
  const isCfp = kind === "cfp"
  const available = isCfp ? form?.open === true : published
  const state = isCfp
    ? { name, eventUrl, form }
    : { name, eventUrl, published, sessions: published ? sessions : [] }
  const hash = await fingerprint(state)
  const url = `${eventUrl}?utm_source=discord&v=${hash.slice(0, 16)}`
  const title = isCfp
    ? available
      ? `${update ? "Call for speakers updated" : "Call for speakers"} — ${name}`
      : `Call for speakers closed — ${name}`
    : available
      ? `${update ? "Agenda updated" : "Published agenda"} — ${name}`
      : `Schedule coming soon — ${name}`
  const scheduledCount = sessions.filter(
    (session) => session.startsAt !== undefined
  ).length
  const description = isCfp
    ? available
      ? `${form?.title ?? "Submit your talk"}\n${form?.closeAt ? `Submit by ${timestamp(form.closeAt)}.` : "Submissions are open."}${form?.tracks.length ? `\nTracks: ${form.tracks.join(", ")}` : ""}`
      : "The call for speakers is currently closed."
    : available
      ? `Explore ${sessions.length} published session${sessions.length === 1 ? "" : "s"}${scheduledCount ? `, including ${scheduledCount} scheduled` : ""}. Open the full program for the latest times, rooms and speakers.`
      : "The organizers are preparing the program. Check the event page for updates."
  const buttons = [
    ...(isCfp && available && form
      ? [
          {
            type: 2,
            style: 5,
            label: "Submit a talk",
            url: `${form.url}?utm_source=discord`,
          },
        ]
      : []),
    {
      type: 2,
      style: 5,
      label: available && !isCfp ? "View agenda" : "View event",
      url: eventUrl,
    },
  ]
  return {
    available,
    hash,
    url,
    payload: {
      embeds: [
        {
          title: truncate(title, 256),
          description: truncate(description, 4096),
          url,
          color: 0x0f6e70,
        },
      ],
      components: [{ type: 1, components: buttons }],
      allowed_mentions: { parse: [] as string[] },
    },
  }
}

export type ScheduledEventPayload = {
  name: string
  description: string
  privacy_level: 2
  entity_type: 3
  entity_metadata: { location: string }
  scheduled_start_time: string
  scheduled_end_time: string
}

/** External native events automatically start/end in Discord. The source link is public. */
export function scheduledEventFor(
  program: DiscordProgram,
  session: DiscordSession
): ScheduledEventPayload | null {
  const { startsAt, durationMinutes } = session
  if (
    !program.published ||
    startsAt === undefined ||
    !Number.isFinite(startsAt) ||
    durationMinutes === undefined ||
    !Number.isFinite(durationMinutes) ||
    durationMinutes <= 0
  )
    return null
  const endsAt = startsAt + durationMinutes * 60_000
  if (
    !Number.isFinite(new Date(startsAt).getTime()) ||
    !Number.isFinite(new Date(endsAt).getTime())
  )
    return null
  const url = `${program.eventUrl}/sessions/${session.id}?utm_source=discord&event=${program.eventId}`
  return {
    name: truncate(session.title.trim() || "Session", 100),
    description: truncate(`${url}\n\n${program.name}`, 1000),
    privacy_level: 2,
    entity_type: 3,
    entity_metadata: {
      location: truncate(
        [session.room, program.venue].filter(Boolean).join(" · ") ||
          (program.eventUrl.length <= 100
            ? program.eventUrl
            : "See Convoke agenda"),
        100
      ),
    },
    scheduled_start_time: new Date(startsAt).toISOString(),
    scheduled_end_time: new Date(endsAt).toISOString(),
  }
}

export type RemoteScheduledEvent = {
  id: string
  creator_id?: string | null
  status: number
  name: string
  description?: string | null
  privacy_level: number
  entity_type: number
  entity_metadata?: { location?: string } | null
  scheduled_start_time: string
  scheduled_end_time?: string | null
}

export function matchesScheduledEvent(
  remote: RemoteScheduledEvent,
  desired: ScheduledEventPayload
): boolean {
  return (
    remote.name === desired.name &&
    remote.description === desired.description &&
    remote.privacy_level === desired.privacy_level &&
    remote.entity_type === desired.entity_type &&
    remote.entity_metadata?.location === desired.entity_metadata.location &&
    Date.parse(remote.scheduled_start_time) ===
      Date.parse(desired.scheduled_start_time) &&
    Date.parse(remote.scheduled_end_time ?? "") ===
      Date.parse(desired.scheduled_end_time)
  )
}

/** Recovery uses the unique public session path and the bot which owns the event. */
export function managedSessionId(
  remote: RemoteScheduledEvent,
  eventId: Id<"events">,
  botId: string
): string | null {
  if (remote.creator_id !== botId) return null
  const firstLine = remote.description?.split("\n")[0]
  if (!firstLine) return null
  try {
    const url = new URL(firstLine)
    if (url.searchParams.get("event") !== eventId) return null
    return /\/sessions\/([^/]+)$/.exec(url.pathname)?.[1] ?? null
  } catch {
    return null
  }
}
