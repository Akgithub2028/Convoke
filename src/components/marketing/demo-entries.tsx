import { Link } from "@tanstack/react-router"
import { toast } from "sonner"
import {
  RiArrowRightLine,
  RiBuilding2Line,
  RiExternalLinkLine,
  RiFileCopyLine,
  RiMicLine,
  RiSendPlaneLine,
  RiUserSettingsLine,
} from "@remixicon/react"
import type { RemixiconComponentType } from "@remixicon/react"

import { DEMO_MODE } from "@/lib/demo-mode"
import { cn } from "@/lib/utils"
import {
  DISPLAY_HEADING,
  MarketingHeading,
  MarketingSection,
  MarketingText,
} from "@/components/marketing/section"
import {
  DEMO_CFP_URL,
  DEMO_ORGANIZER_EMAIL,
  DEMO_ORGANIZER_PASSWORD,
  DEMO_PORTAL_URL,
  DEMO_PROGRAM_URL,
  DEMO_SPONSOR_URL,
  DEMO_WORKSPACE_SLUG,
  DEMO_EVENT_SLUG,
  SECTION_IDS,
} from "@/components/marketing/links"

interface DemoEntry {
  title: string
  description: string
  cta: string
  icon: RemixiconComponentType
  /** Typed router link (organizer demo) vs. plain anchor (public surfaces). */
  to?: "/login"
  href?: string
  /** Extra content between the description and the CTA (the creds block). */
  extra?: React.ReactNode
}

/**
 * The demo credentials, copyable in place. The organizer entrance is the one
 * seat that needs a sign-in, so the account is handed over right here — click
 * to copy, then the CTA takes you to the form that wants it. The login card
 * shows the same pair (both import it from links.ts).
 */
function CredRow({ label, value }: { label: string; value: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard
          .writeText(value)
          .then(() => toast.success(`${label} copied`))
          .catch(() => toast(value))
      }}
      title={`Copy ${label.toLowerCase()}`}
      className="group/cred grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 rounded-md border border-border bg-muted/50 px-2.5 py-2 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span className="col-start-1 row-start-1 text-sm text-muted-foreground">
        {label}
      </span>
      <span className="col-start-1 row-start-2 min-w-0 font-mono text-sm leading-snug text-foreground [overflow-wrap:anywhere]">
        {value}
      </span>
      <RiFileCopyLine
        size={14}
        aria-hidden
        className="col-start-2 row-span-2 row-start-1 text-muted-foreground opacity-65 transition-opacity group-hover/cred:opacity-100 group-focus-visible/cred:opacity-100"
      />
      <span className="sr-only">Copy {label.toLowerCase()}</span>
    </button>
  )
}

const DEMO_ENTRIES: Array<DemoEntry> = [
  {
    title: "The organizer app",
    description:
      "Proposals, reviews, the agenda, email and Discord integration previews. Sign in with the demo account below.",
    cta: "Open the organizer app",
    icon: RiUserSettingsLine,
    to: "/login",
    extra: (
      <div className="mt-2 space-y-1.5">
        <CredRow label="Email" value={DEMO_ORGANIZER_EMAIL} />
        <CredRow label="Password" value={DEMO_ORGANIZER_PASSWORD} />
      </div>
    ),
  },
  {
    title: "The speaker portal",
    description:
      "What a speaker sees once they're accepted: their talks, their profile, their to-do list. No password.",
    cta: "Open the speaker portal",
    icon: RiMicLine,
    href: DEMO_PORTAL_URL,
  },
  {
    title: "The submission form",
    description:
      "The public form a speaker fills in to propose a talk, start to finish. No account needed.",
    cta: "Open the submission form",
    icon: RiSendPlaneLine,
    href: DEMO_CFP_URL,
  },
  {
    title: "The sponsor portal",
    description: "Explore how partners manage their own company profile, team and sponsored sessions.",
    cta: "Open the sponsor portal",
    icon: RiBuilding2Line,
    href: DEMO_SPONSOR_URL,
  },
]

/**
 * Credentials remain independently copyable, with a separate link to each
 * product surface.
 */
const CELL_CLASS =
  "group/card flex h-full flex-col gap-2.5 rounded-2xl border border-border/90 bg-card p-5 shadow-[0_8px_24px_-20px_rgb(34_31_62/0.2)] motion-safe:transition-[transform,border-color,box-shadow] motion-safe:duration-300 motion-safe:hover:-translate-y-1 hover:border-primary-border hover:shadow-[0_20px_44px_-24px_rgb(34_31_62/0.3)] sm:p-6"

const CTA_CLASS =
  "group mt-auto flex items-center justify-between gap-2 rounded-lg border border-border bg-background min-h-12 px-3 py-2.5 text-base leading-snug font-medium text-primary outline-none transition-colors hover:border-primary-border hover:bg-primary-surface focus-visible:ring-3 focus-visible:ring-ring/50"

/**
 * The live-demo entry points, directly under the hero: anyone landing here is
 * one click from a working product on a pre-loaded event, no signup in the way.
 * Rendered only in DEMO_MODE — a self-hosted instance has no seeded demo
 * world, so there is nothing here to enter.
 */
export function DemoEntries() {
  if (!DEMO_MODE) return null
  return (
    <MarketingSection id={SECTION_IDS.demos} tone="muted">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <h2
          className={cn(
            DISPLAY_HEADING,
            "max-w-md text-3xl leading-[1.05] text-balance sm:text-4xl"
          )}
        >
          <MarketingHeading title="See it working," accent="right now." />
        </h2>
        <MarketingText className="max-w-md text-base leading-relaxed sm:text-[17px] text-pretty text-muted-foreground sm:text-right" delay={0.25}>
          A real demo conference with real data in it. Open to anyone, nothing
          to install.
        </MarketingText>
      </div>

      <div className="mt-9 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {DEMO_ENTRIES.map((entry, index) => {
          const cta = (
            <>
              {entry.cta}
              <RiArrowRightLine
                size={15}
                aria-hidden
                className="transition-transform group-hover:translate-x-0.5"
              />
            </>
          )

          return (
            <div key={entry.title} className={CELL_CLASS}>
              <span className="flex size-11 items-center justify-center rounded-xl border border-primary-border bg-primary-surface text-primary shadow-xs motion-safe:transition-transform motion-safe:group-hover/card:-translate-y-0.5">
                <entry.icon size={21} aria-hidden />
              </span>
              <span className="mt-2 block font-heading text-lg font-medium tracking-tight text-foreground">
                {entry.title}
              </span>
              <MarketingText className="text-base leading-relaxed text-muted-foreground sm:text-[17px]" delay={index * 0.08}>
                {entry.description}
              </MarketingText>
              {entry.extra}
              <div className="mt-auto pt-3">
              {entry.to ? (
                <Link to={entry.to} className={CTA_CLASS}>
                  {cta}
                </Link>
              ) : (
                <a href={entry.href} className={CTA_CLASS}>
                  {cta}
                </a>
              )}
              </div>
            </div>
          )
        })}
      </div>

      <p className="mt-6 text-base leading-relaxed text-muted-foreground">
        Attendee view:{" "}
        <a
          href={DEMO_PROGRAM_URL}
          className="inline-flex items-center gap-1 rounded-sm font-medium text-foreground underline underline-offset-4 outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Browse the published program
          <RiExternalLinkLine size={13} aria-hidden />
        </a>
      </p>
      <p className="mt-2 text-base leading-relaxed text-muted-foreground">
        Community view:{" "}
        <Link
          to="/login"
          search={{ redirect: `/app/${DEMO_WORKSPACE_SLUG}/${DEMO_EVENT_SLUG}/settings/integrations` }}
          className="inline-flex items-center gap-1 rounded-sm font-medium text-foreground underline underline-offset-4 outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Preview the Discord integration
          <RiArrowRightLine size={13} aria-hidden />
        </Link>
      </p>
    </MarketingSection>
  )
}
