import { useState } from "react"
import { useMutation, useQuery } from "@tanstack/react-query"
import {
  convexQuery,
  useConvexAction,
  useConvexMutation,
} from "@convex-dev/react-query"
import { api } from "@convex/_generated/api"
import type { FunctionReturnType } from "convex/server"
import { formatDistanceToNow } from "date-fns"
import { toast } from "sonner"
import {
  RiDiscordFill,
  RiErrorWarningLine,
  RiExternalLinkLine,
  RiInformationLine,
  RiLoader4Line,
  RiRefreshLine,
  RiSendPlaneLine,
} from "@remixicon/react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { ConfirmDeleteButton } from "@/components/settings/confirm-delete-button"
import { CopyButton } from "@/components/settings/copy-button"
import type { EventSummary } from "@/lib/current-event"
import { eventPath } from "@/lib/public-links"
import { errorMessage } from "@/lib/errors"

type Connection = FunctionReturnType<typeof api.discord.status>
type Announcement = "cfp" | "agenda"

const COMMANDS = [
  {
    name: "/convoke cfp",
    description: "Share the call for speakers and submission link.",
  },
  {
    name: "/convoke agenda",
    description: "View the published program privately.",
  },
  {
    name: "/convoke publish",
    description: "Announce the published program in the channel.",
  },
  {
    name: "/convoke status",
    description:
      "View submission and review progress privately as the linked organizer.",
  },
]

export function DiscordCard({ event }: { event: EventSummary }) {
  const {
    data: connection,
    isPending,
    isError,
  } = useQuery(convexQuery(api.discord.status, { eventId: event._id }))
  const [setupOpen, setSetupOpen] = useState(false)
  const connectDemo = useMutation({
    mutationFn: useConvexMutation(api.discord.connectDemo),
  })
  const disconnect = useMutation({
    mutationFn: useConvexMutation(api.discord.disconnect),
  })

  async function tryDemo() {
    try {
      await connectDemo.mutateAsync({ eventId: event._id })
      toast.success("Discord demo ready to explore")
    } catch (error) {
      toast.error(errorMessage(error, "Couldn't start the Discord demo."))
    }
  }

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="flex flex-wrap items-center gap-2">
          <RiDiscordFill size={19} aria-hidden className="text-primary" />
          Discord
          {connection?.connected ? (
            <Badge
              variant={connection.lastSyncError ? "destructive" : "secondary"}
            >
              {connection.lastSyncError
                ? "Needs attention"
                : connection.demo
                  ? "Demo mode"
                  : "Connected"}
            </Badge>
          ) : null}
        </CardTitle>
        <CardDescription>
          Bring your community into the event. Share your call for speakers,
          announce the program, and sync published sessions to Discord's native
          scheduled events.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {isPending ? (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : isError ? (
          <Alert variant="destructive">
            <RiErrorWarningLine aria-hidden />
            <AlertTitle>Couldn't load Discord settings</AlertTitle>
            <AlertDescription>Refresh this page to try again.</AlertDescription>
          </Alert>
        ) : connection.connected ? (
          <ConnectedDiscord event={event} connection={connection} />
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="max-w-lg">
                <p className="font-medium">Connect a Discord server</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Pick the channel where your community hears about {event.name}
                  . You can keep using Convoke to run submissions, reviews, and
                  scheduling.
                </p>
              </div>
              {connection.canManage ? (
                <div className="flex flex-wrap gap-2">
                  {connection.canDemo ? (
                    <Button
                      size="sm"
                      disabled={connectDemo.isPending}
                      onClick={() => void tryDemo()}
                    >
                      {connectDemo.isPending
                        ? "Opening demo…"
                        : "Try Discord demo"}
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      disabled={!connection.configured}
                      onClick={() => setSetupOpen(true)}
                    >
                      Connect Discord
                    </Button>
                  )}
                </div>
              ) : null}
            </div>
            {connection.canDemo ? (
              <Alert>
                <RiInformationLine aria-hidden />
                <AlertTitle>Try the integration on this demo event</AlertTitle>
                <AlertDescription>
                  Preview announcements and session sync without authorizing a
                  Discord server or sending any messages.
                </AlertDescription>
              </Alert>
            ) : !connection.configured ? (
              <Alert>
                <RiInformationLine aria-hidden />
                <AlertTitle>Discord setup is required</AlertTitle>
                <AlertDescription>
                  Ask your Convoke deployment administrator to configure the
                  Discord application using the{" "}
                  <a
                    href="/docs/guide/discord"
                    target="_blank"
                    rel="noreferrer"
                  >
                    setup guide
                  </a>
                  .
                </AlertDescription>
              </Alert>
            ) : null}
            {!connection.canManage ? (
              <p className="text-xs text-muted-foreground">
                Only workspace owners and administrators can connect this event
                to Discord.
              </p>
            ) : null}
          </>
        )}
        {!isPending && connection ? <DiscordCommands /> : null}
      </CardContent>
      {connection?.connected && connection.canManage ? (
        <CardFooter className="flex-wrap justify-between gap-3 border-t">
          <p className="max-w-md text-xs text-muted-foreground">
            Disconnect to stop future updates. Existing posts and scheduled
            events in Discord stay in your server.
          </p>
          <ConfirmDeleteButton
            label="Disconnect Discord"
            title="Disconnect Discord?"
            description="Convoke will stop sending announcements and syncing sessions for this event. Existing Discord posts and scheduled events will remain in your server."
            triggerVariant="outline"
            triggerSize="sm"
            confirmLabel="Disconnect"
            successMessage="Discord disconnected"
            fallbackError="Couldn't disconnect Discord."
            onConfirm={() => disconnect.mutateAsync({ eventId: event._id })}
          >
            Disconnect
          </ConfirmDeleteButton>
        </CardFooter>
      ) : null}
      {connection ? (
        <ConnectDiscordDialog
          event={event}
          connection={connection}
          open={setupOpen}
          onOpenChange={setSetupOpen}
        />
      ) : null}
    </Card>
  )
}

function ConnectDiscordDialog({
  event,
  connection,
  open,
  onOpenChange,
}: {
  event: EventSummary
  connection: Connection
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [link, setLink] = useState<{ code: string; expiresAt: number } | null>(
    null
  )
  const createLink = useMutation({
    mutationFn: useConvexMutation(api.discord.createLink),
  })
  const command = link ? `/convoke connect code:${link.code}` : null
  const linkIsCurrent = link && link.expiresAt === connection.linkExpiresAt

  async function generateLink() {
    try {
      setLink(await createLink.mutateAsync({ eventId: event._id }))
    } catch (error) {
      toast.error(errorMessage(error, "Couldn't create a connection code."))
    }
  }

  function changeOpen(next: boolean) {
    if (!next) setLink(null)
    onOpenChange(next)
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {connection.connected ? "Discord connected" : "Connect Discord"}
          </DialogTitle>
          <DialogDescription>
            {connection.connected
              ? `${event.name} is linked to your Discord channel.`
              : `Link ${event.name} to a channel in your Discord server.`}
          </DialogDescription>
        </DialogHeader>
        {connection.connected ? (
          <DialogFooter>
            <Button onClick={() => changeOpen(false)}>Done</Button>
          </DialogFooter>
        ) : (
          <>
            <ol className="space-y-5">
              <li className="space-y-2">
                <p className="font-medium">1. Add Convoke to your server</p>
                <p className="text-sm text-muted-foreground">
                  Choose a server where you have permission to manage the
                  server.
                </p>
                {connection.installUrl ? (
                  <Button
                    nativeButton={false}
                    render={
                      <a
                        href={connection.installUrl}
                        target="_blank"
                        rel="noreferrer"
                      />
                    }
                    variant="outline"
                    size="sm"
                  >
                    Add to Discord <RiExternalLinkLine aria-hidden size={15} />
                  </Button>
                ) : null}
              </li>
              <li className="space-y-2">
                <p className="font-medium">
                  2. Generate a one-time connection code
                </p>
                <p className="text-sm text-muted-foreground">
                  Keep this code private. It authorizes a Discord server manager
                  to link your event.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={
                    createLink.isPending ||
                    !connection.canManage ||
                    !connection.configured
                  }
                  onClick={() => void generateLink()}
                >
                  {createLink.isPending
                    ? "Generating…"
                    : link
                      ? "Generate a new code"
                      : "Generate code"}
                </Button>
              </li>
              <li className="space-y-2">
                <p className="font-medium">
                  3. Connect your announcement channel
                </p>
                <p className="text-sm text-muted-foreground">
                  In your announcement channel, select /convoke connect from
                  Discord’s slash command picker and paste the code into the
                  code field. This page updates automatically when you connect.
                </p>
                {command && linkIsCurrent ? (
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/40 p-2">
                      <code className="min-w-0 flex-1 font-mono text-xs break-all">
                        {command}
                      </code>
                      <CopyButton value={link.code} label="Copy code" />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Expires at{" "}
                      {new Date(link.expiresAt).toLocaleTimeString([], {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                      . Generate a new code if it expires.
                    </p>
                  </div>
                ) : (
                  <code className="block rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
                    /convoke connect code:…
                  </code>
                )}
              </li>
            </ol>
            <DialogFooter>
              <Button variant="outline" onClick={() => changeOpen(false)}>
                Close
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

function ConnectedDiscord({
  event,
  connection,
}: {
  event: EventSummary
  connection: Connection
}) {
  const [announcement, setAnnouncement] = useState<Announcement | null>(null)
  const [preview, setPreview] = useState<{
    text: string
    url?: string
    kind?: Announcement
  } | null>(null)
  const sync = useMutation({
    mutationFn: useConvexAction(api.discordSync.syncNow),
  })
  const update = useMutation({
    mutationFn: useConvexMutation(
      api.discordSync.updateSettings
    ).withOptimisticUpdate((store, args) => {
      const queryArgs = { eventId: args.eventId }
      const current = store.getQuery(api.discord.status, queryArgs)
      if (current) {
        store.setQuery(api.discord.status, queryArgs, {
          ...current,
          autoAnnounce: args.autoAnnounce,
          syncScheduledEvents: args.syncScheduledEvents,
        })
      }
    }),
  })

  async function runSync(announce?: Announcement) {
    try {
      const result = await sync.mutateAsync({ eventId: event._id, announce })
      if (result.error) {
        toast.error(result.error)
        return
      }
      setAnnouncement(null)
      if (connection.demo) {
        setPreview({
          text:
            result.message ??
            `${result.synced} scheduled sessions to sync. ${result.removed} scheduled events to remove.`,
          url: result.previewUrl,
          kind: announce,
        })
        toast.success("Demo preview updated")
      } else if (announce) {
        if (result.announced) toast.success("Announcement sent to Discord")
        else toast.info(result.message ?? "Announcement is already up to date")
      } else {
        toast.success(
          result.message ??
            `Discord updated. ${result.synced} session${result.synced === 1 ? "" : "s"} synced.`
        )
      }
    } catch (error) {
      toast.error(errorMessage(error, "Couldn't update Discord."))
    }
  }

  async function saveSettings(changes: {
    autoAnnounce: boolean
    syncScheduledEvents: boolean
  }) {
    try {
      await update.mutateAsync({ eventId: event._id, ...changes })
    } catch (error) {
      toast.error(errorMessage(error, "Couldn't save the Discord settings."))
    }
  }

  const canManage = connection.canManage
  const programPublished = event.agendaPublishedAt !== undefined
  const syncOff = !connection.autoAnnounce && !connection.syncScheduledEvents
  const channelUrl =
    connection.guildId && connection.channelId
      ? `https://discord.com/channels/${connection.guildId}/${connection.channelId}`
      : undefined

  return (
    <div className="flex flex-col gap-5">
      {connection.demo ? (
        <Alert>
          <RiInformationLine aria-hidden />
          <AlertTitle>Demo connection</AlertTitle>
          <AlertDescription>
            Explore the announcements and scheduled event sync using this
            event's data. Demo actions show a preview here and send nothing to
            Discord.
          </AlertDescription>
        </Alert>
      ) : null}
      {connection.lastSyncError ? (
        <Alert variant="destructive">
          <RiErrorWarningLine aria-hidden />
          <AlertTitle>Last update failed</AlertTitle>
          <AlertDescription>{connection.lastSyncError}</AlertDescription>
        </Alert>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">
            Announcement channel
          </p>
          {connection.demo ? (
            <p className="font-medium">#conference-announcements (demo)</p>
          ) : channelUrl ? (
            <a
              href={channelUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              Open Discord channel <RiExternalLinkLine size={14} aria-hidden />
            </a>
          ) : (
            <p className="font-medium">Connected server</p>
          )}
          <p className="text-xs text-muted-foreground">
            {connection.lastSyncedAt
              ? `Last updated ${formatDistanceToNow(connection.lastSyncedAt, { addSuffix: true })}`
              : "No sync yet"}
          </p>
        </div>
        {canManage ? (
          <Button
            size="sm"
            variant="outline"
            disabled={sync.isPending || update.isPending || syncOff}
            onClick={() => void runSync()}
          >
            {sync.isPending ? (
              <RiLoader4Line className="animate-spin" size={15} aria-hidden />
            ) : (
              <RiRefreshLine size={15} aria-hidden />
            )}
            {connection.demo ? "Preview sync" : "Sync now"}
          </Button>
        ) : null}
      </div>
      <div className="flex flex-col gap-4 rounded-lg border p-4">
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="discord-auto-announce">
              Automatic announcements
            </FieldLabel>
            <FieldDescription>
              Keep the channel informed about call-for-speakers deadlines and
              published program changes.
            </FieldDescription>
          </FieldContent>
          <Switch
            id="discord-auto-announce"
            checked={connection.autoAnnounce}
            disabled={!canManage || update.isPending || sync.isPending}
            onCheckedChange={(checked) =>
              void saveSettings({
                autoAnnounce: checked,
                syncScheduledEvents: connection.syncScheduledEvents,
              })
            }
          />
        </Field>
        <Field orientation="horizontal" className="border-t pt-4">
          <FieldContent>
            <FieldLabel htmlFor="discord-scheduled-events">
              Sync scheduled events
            </FieldLabel>
            <FieldDescription>
              Create and update native Discord scheduled events for upcoming
              published sessions. Members can mark themselves interested and get
              Discord reminders.
            </FieldDescription>
          </FieldContent>
          <Switch
            id="discord-scheduled-events"
            checked={connection.syncScheduledEvents}
            disabled={!canManage || update.isPending || sync.isPending}
            onCheckedChange={(checked) =>
              void saveSettings({
                autoAnnounce: connection.autoAnnounce,
                syncScheduledEvents: checked,
              })
            }
          />
        </Field>
      </div>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          {canManage ? (
            <>
              <Button
                size="sm"
                variant="outline"
                disabled={sync.isPending || update.isPending}
                onClick={() => setAnnouncement("cfp")}
              >
                <RiSendPlaneLine size={15} aria-hidden />{" "}
                {connection.demo ? "Preview CFP" : "Announce CFP"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={
                  sync.isPending || update.isPending || !programPublished
                }
                onClick={() => setAnnouncement("agenda")}
              >
                <RiSendPlaneLine size={15} aria-hidden />{" "}
                {connection.demo ? "Preview program" : "Announce program"}
              </Button>
            </>
          ) : null}
          <Button
            nativeButton={false}
            render={
              <a
                href={eventPath(event.organizationSlug, event.slug)}
                target="_blank"
                rel="noreferrer"
              />
            }
            size="sm"
            variant="ghost"
          >
            View public program <RiExternalLinkLine aria-hidden size={14} />
          </Button>
        </div>
        {!programPublished ? (
          <p className="text-xs text-muted-foreground">
            Publish the agenda in the Agenda section before announcing the
            program or syncing sessions.
          </p>
        ) : null}
      </div>
      {connection.demo && preview ? (
        <div className="rounded-lg border bg-muted/30 p-4" role="status">
          <div className="mb-2 flex items-center gap-2 font-medium">
            <RiDiscordFill aria-hidden size={17} className="text-primary" />{" "}
            Demo output
          </div>
          <p className="text-sm break-words whitespace-pre-wrap">
            {preview.text}
          </p>
          {preview.url ? (
            <Button
              nativeButton={false}
              render={<a href={preview.url} target="_blank" rel="noreferrer" />}
              className="mt-3"
              size="sm"
              variant="outline"
            >
              {preview.kind === "cfp" ? "Submit a talk" : "View program"}{" "}
              <RiExternalLinkLine size={14} aria-hidden />
            </Button>
          ) : null}
        </div>
      ) : null}
      <Dialog
        open={announcement !== null}
        onOpenChange={(open) => {
          if (!open) setAnnouncement(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {connection.demo ? "Preview" : "Announce"}{" "}
              {announcement === "cfp"
                ? "call for speakers"
                : "published program"}
            </DialogTitle>
            <DialogDescription>
              {announcement === "cfp"
                ? `Share the public submission form for ${event.name} with your community.`
                : `Share the published program for ${event.name} with your community.`}{" "}
              {connection.demo
                ? "This generates a sample output without contacting Discord."
                : "This will update the announcement in your connected Discord channel."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={sync.isPending}
              onClick={() => setAnnouncement(null)}
            >
              Cancel
            </Button>
            <Button
              disabled={sync.isPending || !announcement}
              onClick={() => {
                if (announcement) void runSync(announcement)
              }}
            >
              {sync.isPending
                ? "Updating…"
                : connection.demo
                  ? "Show preview"
                  : "Confirm announcement"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function DiscordCommands() {
  return (
    <div className="space-y-3 border-t pt-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium">Commands in Discord</p>
        <a
          href="/docs/guide/discord"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          Discord setup guide <RiExternalLinkLine size={13} aria-hidden />
        </a>
      </div>
      <p className="text-xs text-muted-foreground">
        The linked organizer can publish announcements and check private status.
        Any channel member can view the agenda.
      </p>
      <dl className="grid gap-x-5 gap-y-3 sm:grid-cols-[auto_1fr] sm:items-baseline">
        {COMMANDS.map((command) => (
          <div key={command.name} className="contents">
            <dt>
              <code className="rounded bg-muted px-1.5 py-1 font-mono text-xs">
                {command.name}
              </code>
            </dt>
            <dd className="text-sm text-muted-foreground">
              {command.description}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
