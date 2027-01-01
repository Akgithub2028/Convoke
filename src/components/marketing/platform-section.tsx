import { Link } from "@tanstack/react-router"
import {
  RiCalendarCheckLine,
  RiDiscordLine,
  RiArrowRightLine,
  RiCodeSSlashLine,
  RiPlugLine,
  RiRobot2Line,
  RiTerminalBoxLine,
} from "@remixicon/react"
import type { RemixiconComponentType } from "@remixicon/react"

import { buttonVariants } from "@/components/ui/button"
import { MarketingSection, MarketingText, SectionIntro } from "@/components/marketing/section"
import {
  MCP_ENDPOINT_PATH,
  MCP_TOOL_COUNT,
  PRODUCT_NAME,
  PUBLIC_API_PREFIX,
  PUBLIC_ICS_PATH,
  SECTION_IDS,
} from "@/components/marketing/links"

interface Surface {
  icon: RemixiconComponentType
  title: string
  description: string
  meta: string
  to: "/docs/mcp" | "/docs/guide/publish-your-program" | "/docs/api" | "/docs/guide/discord"
}

/**
 * Four ways out of the app — all of them real, all of them documented. One
 * tight row is the whole section now (trim pass, 2026-08-11): the copilot
 * prompt-chip panel repeated what the MCP cell already says.
 */
const SURFACES: Array<Surface> = [
  {
    icon: RiDiscordLine,
    title: "Discord",
    description: "Turn community members into speakers. Share your call for talks, announce the program and sync sessions to Discord Events.",
    meta: "/convoke agenda",
    to: "/docs/guide/discord",
  },
  {
    icon: RiRobot2Line,
    title: "AI assistant",
    description: `Connect Claude, ChatGPT or Codex and ask in plain English. ${MCP_TOOL_COUNT} things it can do — and it asks you before it changes anything.`,
    meta: `POST ${MCP_ENDPOINT_PATH}`,
    to: "/docs/mcp",
  },
  {
    icon: RiCalendarCheckLine,
    title: "Calendar feed",
    description:
      "Subscribe to the whole program in Google or Apple Calendar. No key needed.",
    meta: `GET ${PUBLIC_ICS_PATH}`,
    to: "/docs/guide/publish-your-program",
  },
  {
    icon: RiCodeSSlashLine,
    title: "Read API",
    description:
      "Put the schedule on your own website. Talks, speakers and proposals as JSON.",
    meta: `GET ${PUBLIC_API_PREFIX}/sessions`,
    to: "/docs/api",
  },
]

export function PlatformSection() {
  return (
    <MarketingSection id={SECTION_IDS.platform} tone="muted">
      <SectionIntro
        icon={RiPlugLine}
        eyebrow="Integrations"
        title="Meet your community where it is."
        accent="Connect the tools you already use."
        description={`Bring your Discord community into the conference, connect Claude, ChatGPT or Codex to ${PRODUCT_NAME}, and share the program with your website and calendar.`}
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SURFACES.map((surface, index) => (
          <Link
            key={surface.title}
            to={surface.to}
            className="group/surface flex min-w-0 flex-col gap-3 rounded-2xl border border-border/90 bg-card p-6 outline-none shadow-[0_8px_24px_-20px_rgb(34_31_62/0.22)] motion-safe:transition-[transform,box-shadow,border-color] motion-safe:duration-300 motion-safe:hover:-translate-y-1 hover:border-primary-border hover:shadow-[0_22px_48px_-24px_rgb(34_31_62/0.26)] focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="flex items-center justify-between">
              <span className="flex size-11 items-center justify-center rounded-xl border border-primary-border bg-primary-surface text-primary shadow-xs"><surface.icon size={21} aria-hidden /></span>
              <RiArrowRightLine size={18} aria-hidden className="text-muted-foreground motion-safe:transition-transform motion-safe:group-hover/surface:translate-x-1 group-hover/surface:text-primary" />
            </span>
            <span className="font-heading text-lg font-medium text-foreground">
              {surface.title}
            </span>
            <MarketingText className="text-base leading-relaxed text-muted-foreground sm:text-[17px]" delay={index * 0.1}>
              {surface.description}
            </MarketingText>
            {/* `mt-auto`: the endpoints line up across the row even when one
                description wraps to two lines. */}
            <code className="mt-auto block overflow-x-auto rounded-lg border border-border/70 bg-muted/60 px-3 py-2 font-mono text-sm whitespace-nowrap text-muted-foreground">
              {surface.meta}
            </code>
          </Link>
        ))}
      </div>

      <div className="mt-7">
        <Link to="/docs" className={buttonVariants({ variant: "outline", className: "text-base" })}>
          <RiTerminalBoxLine aria-hidden />
          Read the docs
        </Link>
      </div>
    </MarketingSection>
  )
}
