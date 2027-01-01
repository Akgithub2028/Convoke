"use node"

import { createPublicKey, verify } from "node:crypto"
import { v } from "convex/values"
import { internalAction } from "./_generated/server"

/** Verify Discord's signature over the timestamp and exact request bytes. */
export function verifyDiscordSignature(
  key: string,
  timestamp: string,
  signature: string,
  body: ArrayBuffer,
  now = Date.now()
): boolean {
  if (!/^[0-9a-f]{64}$/i.test(key) || !/^[0-9a-f]{128}$/i.test(signature))
    return false
  if (
    !/^\d{10}$/.test(timestamp) ||
    Math.abs(now - Number(timestamp) * 1000) > 5 * 60_000
  )
    return false
  try {
    // Discord provides a raw 32-byte Ed25519 key. Wrap it in the standard
    // SubjectPublicKeyInfo prefix consumed by Node's crypto verifier.
    const publicKey = createPublicKey({
      key: Buffer.from(`302a300506032b6570032100${key}`, "hex"),
      format: "der",
      type: "spki",
    })
    return verify(
      null,
      Buffer.concat([Buffer.from(timestamp), Buffer.from(body)]),
      publicKey,
      Buffer.from(signature, "hex")
    )
  } catch {
    return false
  }
}

export const signature = internalAction({
  args: { timestamp: v.string(), signature: v.string(), body: v.bytes() },
  returns: v.boolean(),
  handler: async (_ctx, args) =>
    verifyDiscordSignature(
      process.env.DISCORD_PUBLIC_KEY ?? "",
      args.timestamp,
      args.signature,
      args.body
    ),
})
