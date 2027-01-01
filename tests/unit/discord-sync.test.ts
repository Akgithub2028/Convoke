import { describe, expect, it } from "vitest"
import type { Id } from "../../convex/_generated/dataModel"
import {
  announcementFor,
  managedSessionId,
  matchesScheduledEvent,
  scheduledEventFor,
  truncate,
} from "../../convex/lib/discordSync"
import type {
  DiscordProgram,
  RemoteScheduledEvent,
} from "../../convex/lib/discordSync"

const eventId = "event" as Id<"events">
const sessionId = "session" as Id<"submissions">
const startsAt = Date.UTC(2030, 1, 2, 10)
const program: DiscordProgram = {
  eventId,
  name: "AI conference",
  timezone: "UTC",
  eventUrl: "https://convoke.example/e/community/ai-conference",
  venue: "Innovation center",
  published: true,
  form: {
    url: "https://convoke.example/submit/community/ai-conference/cfp",
    title: "Call for talks",
    open: true,
    closeAt: Date.UTC(2030, 0, 25),
    tracks: ["AI Agents", "Infrastructure"],
  },
  sessions: [
    {
      id: sessionId,
      title: "Building agents",
      startsAt,
      durationMinutes: 30,
      room: "Hall A",
    },
  ],
}

describe("Discord announcement versions", () => {
  it("creates canonical submissions and event links without mentioning users", async () => {
    const announcement = await announcementFor(program, "cfp")
    expect(announcement.available).toBe(true)
    expect(announcement.payload.components[0].components).toMatchObject([
      {
        label: "Submit a talk",
        url: `${program.form!.url}?utm_source=discord`,
      },
      { label: "View event", url: program.eventUrl },
    ])
    expect(announcement.payload.allowed_mentions.parse).toEqual([])
    expect(announcement.payload.embeds[0].description).toContain("AI Agents")
  })

  it("deduplicates an unchanged announcement but versions deadline and agenda changes", async () => {
    const original = await announcementFor(program, "cfp")
    expect((await announcementFor(program, "cfp", true)).hash).toBe(
      original.hash
    )
    const changed = await announcementFor(
      { ...program, form: { ...program.form!, closeAt: startsAt } },
      "cfp",
      true
    )
    expect(changed.hash).not.toBe(original.hash)
    expect(changed.payload.embeds[0].title).toContain("updated")
    const moved = {
      ...program,
      sessions: [{ ...program.sessions[0], startsAt: startsAt + 60_000 }],
    }
    expect((await announcementFor(moved, "agenda")).hash).not.toBe(
      (await announcementFor(program, "agenda")).hash
    )
    expect((await announcementFor(moved, "cfp")).hash).toBe(original.hash)
  })

  it("hides an unpublished agenda and removes the closed CFP submit action", async () => {
    const draft = { ...program, published: false }
    const hidden = await announcementFor(draft, "agenda")
    expect(hidden.available).toBe(false)
    expect(JSON.stringify(hidden.payload)).not.toContain("Building agents")
    expect(hidden.hash).toBe(
      (await announcementFor({ ...draft, sessions: [] }, "agenda")).hash
    )
    const closed = await announcementFor(
      { ...program, form: { ...program.form!, open: false } },
      "cfp"
    )
    expect(closed.available).toBe(false)
    expect(
      closed.payload.components[0].components.map((button) => button.label)
    ).toEqual(["View event"])
  })
})

describe("Discord native events", () => {
  it("represents public sessions as external native events with exact start and end times", () => {
    const payload = scheduledEventFor(program, program.sessions[0])!
    expect(payload).toMatchObject({
      name: "Building agents",
      entity_type: 3,
      privacy_level: 2,
      entity_metadata: { location: "Hall A · Innovation center" },
      scheduled_start_time: "2030-02-02T10:00:00.000Z",
      scheduled_end_time: "2030-02-02T10:30:00.000Z",
    })
    expect(payload.description).toContain(
      `${program.eventUrl}/sessions/${sessionId}?utm_source=discord&event=${eventId}`
    )
    expect(
      scheduledEventFor({ ...program, published: false }, program.sessions[0])
    ).toBeNull()
    expect(
      scheduledEventFor(program, {
        ...program.sessions[0],
        startsAt: undefined,
      })
    ).toBeNull()
    expect(
      scheduledEventFor(program, { ...program.sessions[0], durationMinutes: 0 })
    ).toBeNull()
  })

  it("recovers only bot-owned scheduled events for the same Convoke event", () => {
    const remote: RemoteScheduledEvent = {
      ...scheduledEventFor(program, program.sessions[0])!,
      id: "discord-event",
      creator_id: "bot",
      status: 1,
    }
    expect(managedSessionId(remote, eventId, "bot")).toBe(sessionId)
    expect(managedSessionId(remote, eventId, "someone-else")).toBeNull()
    expect(
      managedSessionId(remote, "another-event" as Id<"events">, "bot")
    ).toBeNull()
    expect(
      managedSessionId(
        { ...remote, description: "Community meetup" },
        eventId,
        "bot"
      )
    ).toBeNull()
    expect(
      matchesScheduledEvent(
        remote,
        scheduledEventFor(program, program.sessions[0])!
      )
    ).toBe(true)
    expect(
      matchesScheduledEvent(
        remote,
        scheduledEventFor(program, {
          ...program.sessions[0],
          durationMinutes: 40,
        })!
      )
    ).toBe(false)
  })

  it("keeps Discord field lengths valid when a title contains emoji", () => {
    expect(truncate("x".repeat(99) + "🙂", 100)).toHaveLength(99)
    const payload = scheduledEventFor(program, {
      ...program.sessions[0],
      title: "🙂".repeat(100),
    })!
    expect(payload.name.length).toBeLessThanOrEqual(100)
  })
})
