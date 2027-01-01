import { internal } from "./_generated/api"
import { httpAction } from "./_generated/server"
import { parseDiscordCommand } from "./lib/discord"

export const handleDiscordInteraction = httpAction(async (ctx, request) => {
  const applicationId = process.env.DISCORD_APPLICATION_ID
  const key = process.env.DISCORD_PUBLIC_KEY
  if (!applicationId || !key)
    return new Response("Discord is not configured", { status: 503 })
  const timestamp = request.headers.get("X-Signature-Timestamp") ?? ""
  const signature = request.headers.get("X-Signature-Ed25519") ?? ""
  if (
    !/^\d{10}$/.test(timestamp) ||
    !/^[0-9a-f]{128}$/i.test(signature) ||
    Math.abs(Date.now() - Number(timestamp) * 1000) > 5 * 60_000
  ) {
    return new Response("Invalid signature", { status: 401 })
  }
  const body = await request.arrayBuffer()
  if (body.byteLength > 65_536)
    return new Response("Request too large", { status: 413 })
  if (
    !(await ctx.runAction(internal.discordVerify.signature, {
      timestamp,
      signature,
      body,
    }))
  )
    return new Response("Invalid signature", { status: 401 })
  let payload: unknown
  try {
    payload = JSON.parse(new TextDecoder().decode(body))
  } catch {
    return new Response("Invalid request", { status: 400 })
  }
  if (
    typeof payload === "object" &&
    payload !== null &&
    "type" in payload &&
    payload.type === 1
  ) {
    // Discord sends a signed PING when saving the Interactions Endpoint URL.
    return Response.json({ type: 1 })
  }
  const command = parseDiscordCommand(payload, applicationId)
  if (!command)
    return Response.json({
      type: 4,
      data: {
        content: "Use /convoke in a server channel.",
        flags: 64,
        allowed_mentions: { parse: [] },
      },
    })
  const result = await ctx.runMutation(internal.discord.command, command)
  return Response.json({
    type: 4,
    data: {
      content: result.content,
      flags: result.ephemeral ? 64 : 0,
      allowed_mentions: { parse: [] },
      components: result.buttons.length
        ? [
            {
              type: 1,
              components: result.buttons.map((button) => ({
                type: 2,
                style: 5,
                ...button,
              })),
            },
          ]
        : [],
    },
  })
})
