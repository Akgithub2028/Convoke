/** Discord's numeric IDs are snowflakes; retain them as strings throughout. */
export const discordIdPattern = /^\d{17,20}$/

export function isDiscordManager(permissions: string): boolean {
  if (!/^\d{1,24}$/.test(permissions)) return false
  const bits = BigInt(permissions)
  return (bits & (8n | 32n)) !== 0n // Administrator or Manage Guild
}

export function discordInstallUrl(applicationId: string): string {
  const permissions =
    (1n << 10n) |
    (1n << 11n) |
    (1n << 14n) |
    (1n << 16n) |
    (1n << 33n) |
    (1n << 44n)
  const params = new URLSearchParams({
    client_id: applicationId,
    scope: "bot applications.commands",
    permissions: String(permissions),
    integration_type: "0",
  })
  return `https://discord.com/oauth2/authorize?${params}`
}

/** Avoid user-entered text formatting or mentioning channel members. */
export function discordText(value: string, maxLength = 120): string {
  return value
    .replace(/[\r\n]+/g, " ")
    .replace(/([\\`*_~|>])/g, "\\$1")
    .slice(0, maxLength)
}

export function discordTime(ms: number, format: "f" | "F" | "R" = "f"): string {
  return `<t:${Math.floor(ms / 1000)}:${format}>`
}

export type DiscordCommand = "connect" | "cfp" | "agenda" | "publish" | "status"

export function parseDiscordCommand(payload: unknown, applicationId: string) {
  if (typeof payload !== "object" || payload === null) return null
  const body = payload as Record<string, unknown>
  if (body.application_id !== applicationId || body.type !== 2) return null
  if (typeof body.id !== "string" || !discordIdPattern.test(body.id))
    return null
  if (
    typeof body.guild_id !== "string" ||
    !discordIdPattern.test(body.guild_id)
  )
    return null
  if (
    typeof body.channel_id !== "string" ||
    !discordIdPattern.test(body.channel_id)
  )
    return null
  const member = body.member as
    { user?: { id?: unknown }; permissions?: unknown } | undefined
  if (
    typeof member?.user?.id !== "string" ||
    !discordIdPattern.test(member.user.id)
  )
    return null
  if (typeof member.permissions !== "string") return null
  const data = body.data as { name?: unknown; options?: unknown } | undefined
  if (
    data?.name !== "convoke" ||
    !Array.isArray(data.options) ||
    data.options.length !== 1
  )
    return null
  const sub = data.options[0] as {
    name?: unknown
    type?: unknown
    options?: unknown
  } | null
  if (!sub || sub.type !== 1 || typeof sub.name !== "string") return null
  const commands = ["connect", "cfp", "agenda", "publish", "status"] as const
  const command = commands.find((value) => value === sub.name)
  if (!command) return null
  let code: string | undefined
  if (command === "connect") {
    if (!Array.isArray(sub.options) || sub.options.length !== 1) return null
    const option = sub.options[0] as {
      name?: unknown
      type?: unknown
      value?: unknown
    } | null
    if (
      option?.name !== "code" ||
      option.type !== 3 ||
      typeof option.value !== "string"
    )
      return null
    code = option.value.trim()
  }
  return {
    command,
    interactionId: body.id,
    guildId: body.guild_id,
    channelId: body.channel_id,
    discordUserId: member.user.id,
    permissions: member.permissions,
    ...(code === undefined ? {} : { code }),
  }
}
