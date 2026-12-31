import { Link } from "@tanstack/react-router"
import { RiCheckLine } from "@remixicon/react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DISPLAY_HEADING,
  MarketingSection,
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
        title="Choose how you run Convoke"
        description="Run it yourself today or use our managed cloud service when it launches."
      />

      <div className="mx-auto mt-12 grid max-w-5xl gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
        <PlanCard
          name="Self-host"
          price="$0"
          cadence="software cost"
          summary="Deploy Convoke on your own infrastructure and manage your hosting costs."
          points={SELF_HOST_POINTS}
          action={
            <Link to="/docs/self-host" className={buttonVariants({ variant: "outline", size: "lg", className: "w-full" })}>
              Self-hosting guide
            </Link>
          }
        />
        <PlanCard
          featured
          badge="Coming soon"
          name="Cloud"
          price="$29"
          cadence="/ month per workspace"
          summary="Managed hosting for your entire event team. Planned launch pricing."
          points={CLOUD_POINTS}
          action={
            DEMO_MODE ? (
              <a href={`#${SECTION_IDS.demos}`} className={buttonVariants({ size: "lg", className: "w-full" })}>
                Try the free demo
              </a>
            ) : (
              <Button size="lg" disabled className="w-full">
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
        "flex h-full flex-col bg-card px-6 py-7",
        featured && "bg-card ring-1 ring-primary ring-inset"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-heading text-base font-medium text-foreground">
          {name}
        </h3>
        {badge ? (
          <Badge className="h-6 rounded-full px-2.5">{badge}</Badge>
        ) : null}
      </div>

      <p className="mt-5 flex items-baseline gap-2">
        <span className={cn(DISPLAY_HEADING, "text-4xl leading-none")}>
          {price}
        </span>
        <span className="text-sm text-muted-foreground">{cadence}</span>
      </p>

      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        {summary}
      </p>

      <div className="mt-7">{action}</div>

      <ul className="mt-7 space-y-2.5 border-t border-border pt-6">
        {points.map((point) => (
          <li key={point} className="flex gap-2.5 text-sm">
            <RiCheckLine
              size={17}
              aria-hidden
              className="mt-0.5 shrink-0 text-muted-foreground"
            />
            <span className="leading-relaxed text-foreground">{point}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
