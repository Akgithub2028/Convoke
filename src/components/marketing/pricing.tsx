import { Link } from "@tanstack/react-router"
import { RiCheckLine } from "@remixicon/react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  DISPLAY_HEADING,
  MarketingSection,
  SectionIntro,
} from "@/components/marketing/section"
import { SECTION_IDS } from "@/components/marketing/links"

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
        title="Simple cloud pricing"
        description="One hosted workspace for your event team. Explore the product with the free live demo."
      />

      <div className="mx-auto mt-12 grid max-w-lg overflow-hidden rounded-2xl border border-border bg-border">
        <PlanCard
          featured
          badge="Planned pricing"
          name="Cloud"
          price="$29"
          cadence="/ month per workspace"
          summary="Hosted event management for your whole team. Billing is coming soon."
          points={CLOUD_POINTS}
          action={
            <Link to="/login" className={buttonVariants({ size: "lg", className: "w-full" })}>
              Get started
            </Link>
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
