import { createFileRoute } from "@tanstack/react-router"

import {
  Callout,
  DocArticle,
  Step,
  Steps,
} from "@/components/docs/doc-primitives"

export const Route = createFileRoute("/docs/guide/discord")({
  component: Page,
  head: () => ({ meta: [{ title: "Discord integration · Convoke docs" }] }),
})

function Page() {
  return (
    <DocArticle
      title="Discord integration"
      lead="Collect talks from your community, run the review in Convoke and bring the published program back to Discord."
    >
      <Steps>
        <Step title="Open Event settings → Integrations → Discord.">
          <p className="doc-prose">
            Choose the event you want to connect. Add the Convoke app to your
            Discord server. You need permission to manage the server and
            permission to administer the event in Convoke.
          </p>
        </Step>
        <Step title="Link your announcement channel.">
          <p className="doc-prose">
            Generate a one-time setup code in Convoke. In your chosen Discord
            channel, run <code>/convoke connect</code> with that code. The code
            expires and can only be used once.
          </p>
        </Step>
        <Step title="Invite your community to submit talks.">
          <p className="doc-prose">
            Run <code>/convoke cfp</code> to share the call for speakers.
            Community members follow the submission link to your public form,
            then you review proposals and coordinate speakers in Convoke.
          </p>
        </Step>
        <Step title="Publish the program and share it.">
          <p className="doc-prose">
            Publish your agenda in Convoke when it is ready. Use{" "}
            <code>/convoke publish</code> to announce it in Discord. Community
            members can use <code>/convoke agenda</code> to find the published
            program. The organizer who linked the channel can check progress
            privately with <code>/convoke status</code>.
          </p>
        </Step>
        <Step title="Keep upcoming sessions in sync.">
          <p className="doc-prose">
            Use the Discord integration settings to control announcements and
            scheduled event synchronization. Convoke remains the source of truth
            for session times and publication. Discord allows up to 100
            scheduled or active events per server, including events created by
            other apps.
          </p>
        </Step>
      </Steps>
      <div className="my-8">
        <Callout tone="note">
          The shared demo lets you explore announcement previews without a
          Discord server. Live connections require a configured Discord app.
        </Callout>
      </div>
      <div className="doc-prose">
        <h2>Self-hosted setup</h2>
        <ol>
          <li>
            Create an application in the{" "}
            <a href="https://discord.com/developers/applications">
              Discord Developer Portal
            </a>{" "}
            and enable server installation.
          </li>
          <li>
            Configure the <code>bot</code> and{" "}
            <code>applications.commands</code> scopes. Grant View Channel, Send
            Messages, Embed Links, Read Message History, Create Events and
            Manage Events permissions.
          </li>
          <li>
            Set <code>DISCORD_APPLICATION_ID</code>,{" "}
            <code>DISCORD_PUBLIC_KEY</code> and <code>DISCORD_BOT_TOKEN</code>{" "}
            in the Convex deployment environment. Keep the bot token
            server-side.
          </li>
          <li>
            Set the Interactions Endpoint URL to your Convex HTTP endpoint, for
            example{" "}
            <code>
              https://your-deployment.convex.site/discord/interactions
            </code>
            .
          </li>
          <li>
            With the application ID and bot token in your shell environment, run{" "}
            <code>node scripts/register-discord.mjs</code> from the repository
            root.
          </li>
        </ol>
        <p className="doc-prose">
          See the{" "}
          <a href="https://docs.discord.com/developers/quick-start/getting-started">
            Discord developer setup guide
          </a>{" "}
          for application configuration.
        </p>
      </div>
    </DocArticle>
  )
}
