import { Link } from "@tanstack/react-router"
import { RiCheckLine, RiCloudLine, RiServerLine } from "@remixicon/react"
import type { RemixiconComponentType } from "@remixicon/react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DISPLAY_HEADING,
  MarketingSection,
  MarketingText,
  SectionIntro,
} from "@/components/marketing/section"
import { SECTION_IDS } from "@/components/marketing/links"
import { DEMO_MODE } from "@/lib/demo-mode"

const SELF_HOST_POINTS = [
  "Access the complete product code",
  "Run on your own infrastructure",
  "Manage your own data and configuration",
]

const CLOUD_POINTS = [
  "Manage events, submissions and speakers in one place",
  "Access the full event workflow",
  "Team collaboration in one workspace",
]

export function Pricing() {
  return (
    <MarketingSection id={SECTION_IDS.pricing} tone="muted">
      <SectionIntro
        align="center"
        title="Choose how you"
        accent="run Convoke."
        description="Run it yourself today or use our managed cloud service when it launches."
      />

      <div className="mx-auto mt-12 grid max-w-5xl gap-5 sm:grid-cols-2">
        <PlanCard
          icon={RiServerLine}
          name="Self-host"
          price="$0"
          cadence="software cost"
          summary="Deploy Convoke on your own infrastructure and manage your hosting costs."
          points={SELF_HOST_POINTS}
          action={
            <Link to="/docs/self-host" className={buttonVariants({ variant: "outline", size: "lg", className: "w-full text-base" })}>
              Self-hosting guide
            </Link>
          }
        />
        <PlanCard
          icon={RiCloudLine}
          featured
          badge="Coming soon"
          name="Cloud"
          price="$29"
          cadence="/ month per workspace"
          summary="Managed hosting for your entire event team. Planned launch pricing."
          points={CLOUD_POINTS}
          action={
            DEMO_MODE ? (
              <a href={`#${SECTION_IDS.demos}`} className={buttonVariants({ size: "lg", className: "w-full text-base" })}>
                Try the free demo
              </a>
            ) : (
              <Button size="lg" disabled className="w-full text-base">
                Coming soon
              </Button>
            )
          }
        />
      </div>
    </MarketingSection>
  )
}

interface PlanCardProps {
  icon: RemixiconComponentType
  name: string
  price: string
  cadence: string
  summary: string
  points: Array<string>
  action: React.ReactNode
  featured?: boolean
  badge?: string
}

function PlanCard({
  icon: Icon,
  name,
  price,
  cadence,
  summary,
  points,
  action,
  featured = false,
  badge,
}: PlanCardProps) {
  return (
    <div
      data-featured={featured ? "" : undefined}
      className={cn(
        "group/plan relative flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-[0_10px_36px_-25px_rgb(34_31_62/0.23)] motion-safe:transition-[transform,box-shadow,border-color] motion-safe:duration-300 motion-safe:ease-out motion-safe:hover:-translate-y-1.5 hover:border-primary-border hover:shadow-[0_25px_54px_-24px_rgb(34_31_62/0.33)] sm:p-8",
        featured && "border-primary-border bg-[radial-gradient(ellipse_at_top_right,var(--primary-surface),white_54%)]"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl border border-primary-border bg-primary-surface text-primary shadow-xs"><Icon size={21} aria-hidden /></span>
          <h3 className="font-heading text-lg font-medium text-foreground">{name}</h3>
        </span>
        {badge ? (
          <Badge className="h-7 rounded-full px-3 text-sm">{badge}</Badge>
        ) : null}
      </div>

      <p className="mt-8 flex flex-wrap items-baseline gap-2">
        <span className={cn(DISPLAY_HEADING, "text-[2.75rem] leading-none sm:text-5xl")}>
          {price}
        </span>
        <span className="text-base text-muted-foreground">{cadence}</span>
      </p>

      <MarketingText className="mt-4 flex-1 text-base leading-relaxed text-muted-foreground sm:text-[17px]" delay={featured ? 0.15 : 0.05}>
        {summary}
      </MarketingText>

      <div className="mt-7">{action}</div>

      <ul className="mt-7 space-y-2.5 border-t border-border pt-6 lg:min-h-36">
        {points.map((point) => (
          <li key={point} className="flex gap-2.5 text-base">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-surface text-primary"><RiCheckLine size={14} aria-hidden /></span>
            <span className="leading-relaxed text-foreground">{point}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
