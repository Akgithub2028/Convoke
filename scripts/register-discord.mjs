// Run with DISCORD_APPLICATION_ID and DISCORD_BOT_TOKEN in the environment.
// POST upserts only Convoke's command, preserving any other application commands.
const command = {
  name: "convoke",
  description: "Manage your conference and discover its program",
  type: 1,
  integration_types: [0],
  contexts: [0],
  options: [
    {
      type: 1,
      name: "connect",
      description: "Link this channel to an event using a Convoke setup code",
      options: [
        {
          type: 3,
          name: "code",
          description: "One-time setup code",
          required: true,
        },
      ],
    },
    { type: 1, name: "cfp", description: "Announce the call for speakers" },
    {
      type: 1,
      name: "agenda",
      description: "View the published conference agenda",
    },
    {
      type: 1,
      name: "publish",
      description: "Share the published program with your community",
    },
    {
      type: 1,
      name: "status",
      description: "Privately check submission and review progress",
    },
  ],
}

if (process.argv.includes("--dry-run")) {
  console.log(JSON.stringify(command, null, 2))
} else {
  const { DISCORD_APPLICATION_ID: appId, DISCORD_BOT_TOKEN: token } =
    process.env
  if (!appId || !/^\d+$/.test(appId) || !token) {
    throw new Error("Set DISCORD_APPLICATION_ID and DISCORD_BOT_TOKEN first.")
  }
  const response = await fetch(
    `https://discord.com/api/v10/applications/${appId}/commands`,
    {
      method: "POST",
      headers: {
        Authorization: `Bot ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
      signal: AbortSignal.timeout(15_000),
    }
  )
  if (!response.ok)
    throw new Error(
      `Discord command registration failed (HTTP ${response.status}).`
    )
  console.log("Registered /convoke for server installations.")
}
