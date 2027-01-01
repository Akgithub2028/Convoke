import { generateKeyPairSync, sign } from "node:crypto"
import { describe, expect, it } from "vitest"
import {
  discordInstallUrl,
  discordText,
  isDiscordManager,
  parseDiscordCommand,
} from "../../convex/lib/discord"
import { verifyDiscordSignature } from "../../convex/discordVerify"

const appId = "123456789012345678"
const guildId = "223456789012345678"
const channelId = "323456789012345678"
const userId = "423456789012345678"
const interaction = {
  type: 2,
  id: "523456789012345678",
  application_id: appId,
  guild_id: guildId,
  channel_id: channelId,
  member: { user: { id: userId }, permissions: "32" },
  data: {
    name: "convoke",
    options: [
      {
        name: "connect",
        type: 1,
        options: [{ name: "code", type: 3, value: "secret" }],
      },
    ],
  },
}

describe("Discord interactions", () => {
  it("verifies signatures against exact payload and rejects expired or future timestamps", () => {
    const { publicKey, privateKey } = generateKeyPairSync("ed25519")
    const key = publicKey
      .export({ type: "spki", format: "der" })
      .subarray(-32)
      .toString("hex")
    const now = 1_800_000_000_000
    const timestamp = String(now / 1000)
    const body = new TextEncoder().encode(JSON.stringify(interaction))
    const signature = sign(
      null,
      Buffer.concat([Buffer.from(timestamp), Buffer.from(body)]),
      privateKey
    ).toString("hex")
    expect(
      verifyDiscordSignature(key, timestamp, signature, body.buffer, now)
    ).toBe(true)
    const changed = new TextEncoder().encode(
      JSON.stringify({ ...interaction, channel_id: "999" })
    )
    expect(
      verifyDiscordSignature(key, timestamp, signature, changed.buffer, now)
    ).toBe(false)
    expect(
      verifyDiscordSignature(
        key,
        timestamp,
        signature,
        body.buffer,
        now + 301_000
      )
    ).toBe(false)
    expect(
      verifyDiscordSignature(
        key,
        timestamp,
        signature,
        body.buffer,
        now - 301_000
      )
    ).toBe(false)
    expect(
      verifyDiscordSignature(key, timestamp, "z".repeat(128), body.buffer, now)
    ).toBe(false)
  })

  it("parses the signed guild, channel, user and command independently of any client input", () => {
    expect(parseDiscordCommand(interaction, appId)).toEqual({
      command: "connect",
      interactionId: interaction.id,
      guildId,
      channelId,
      discordUserId: userId,
      permissions: "32",
      code: "secret",
    })
    expect(
      parseDiscordCommand({ ...interaction, guild_id: undefined }, appId)
    ).toBeNull()
    expect(
      parseDiscordCommand({ ...interaction, application_id: guildId }, appId)
    ).toBeNull()
    expect(
      parseDiscordCommand(
        {
          ...interaction,
          member: { ...interaction.member, permissions: null },
        },
        appId
      )
    ).toBeNull()
    expect(
      parseDiscordCommand(
        { ...interaction, data: { name: "convoke", options: [null] } },
        appId
      )
    ).toBeNull()
    expect(
      parseDiscordCommand(
        {
          ...interaction,
          data: { name: "convoke", options: [{ name: "agenda", type: 1 }] },
        },
        appId
      )?.command
    ).toBe("agenda")
  })

  it("requires Manage Guild or Administrator for privileged Discord commands", () => {
    expect(isDiscordManager("32")).toBe(true)
    expect(isDiscordManager("8")).toBe(true)
    expect(isDiscordManager("64")).toBe(false)
    expect(isDiscordManager("-1")).toBe(false)
    expect(isDiscordManager("oops")).toBe(false)
    const permissions = BigInt(
      new URL(discordInstallUrl(appId)).searchParams.get("permissions") ?? "0"
    )
    expect(permissions & (1n << 33n)).toBeTruthy()
    expect(permissions & (1n << 44n)).toBeTruthy()
    expect(permissions & 8n).toBeFalsy()
    expect(discordText("Hello **world**\n")).toBe("Hello \\*\\*world\\*\\* ")
  })
})
