import { Link } from "@tanstack/react-router"
import {
  RiArrowRightLine,
  RiCalendarScheduleLine,
  RiGlobalLine,
  RiInboxUnarchiveLine,
  RiLayoutGridLine,
  RiMailSendLine,
  RiScalesLine,
  RiSurveyLine,
  RiUserVoiceLine,
} from "@remixicon/react"
import type { RemixiconComponentType } from "@remixicon/react"

import { DEMO_MODE } from "@/lib/demo-mode"
import { cn } from "@/lib/utils"
import {
  DISPLAY_HEADING,
  MarketingHeading,
  MarketingSection,
  MarketingText,
  SectionIntro,
} from "@/components/marketing/section"
import { ProductShot } from "@/components/marketing/product-shot"
import type { ProductShotVariant } from "@/components/marketing/product-shot"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DEMO_CFP_URL,
  DEMO_PORTAL_URL,
  DEMO_PROGRAM_URL,
  SECTION_IDS,
} from "@/components/marketing/links"

const LINK_CLASS =
  "inline-flex items-center gap-1.5 rounded-sm text-base font-medium text-primary outline-none hover:underline hover:underline-offset-4 focus-visible:ring-3 focus-visible:ring-ring/50"

interface Pillar {
  icon: RemixiconComponentType
  title: string
  description: string
  shot: ProductShotVariant
}

/**
 * The four jobs, as the header row of the showcase block. Each title names the
 * job in plain words and each line says what actually happens — no metaphors
 * (copy pass, 2026-08-12).
 */
const PILLARS: Array<Pillar> = [
  {
    icon: RiInboxUnarchiveLine,
    title: "Collect proposals",
    description:
      "One public form. Every talk that comes in lands in one list, sorted by track.",
    shot: "form",
  },
  {
    icon: RiScalesLine,
    title: "Review and decide",
    description:
      "Your reviewers score the talks. You accept or decline, then send the news.",
    shot: "submissions",
  },
  {
    icon: RiCalendarScheduleLine,
    title: "Build the agenda",
    description:
      "Drag each talk into a room and a time. Double-bookings are flagged for you.",
    shot: "agenda",
  },
  {
    icon: RiMailSendLine,
    title: "Email your speakers",
    description:
      "Ready-made emails send themselves, with the calendar invite attached.",
    shot: "communications",
  },
]

interface FeatureRow {
  eyebrow: string
  title: string
  accent: string
  description: string
  icon: RemixiconComponentType
  shot: ProductShotVariant
  link: { label: string; to?: "/login"; href?: string }
}

/**
 * The rest of the product, one row per screen — each with its real capture.
 * One line of copy per row, deliberately: the screenshot beside it is doing the
 * explaining (trim pass, 2026-08-11).
 */
const FEATURES: Array<FeatureRow> = [
  {
    eyebrow: "Form builder",
    title: "Collect proposals with",
    accent: "a form of your own.",
    description:
      "A step-by-step wizard writes your public submission form: your questions, your tracks, your deadline. Nothing to code, and you can change it after it's live.",
    icon: RiSurveyLine,
    shot: "form",
    link: { label: "See the live form", href: DEMO_CFP_URL },
  },
  {
    eyebrow: "Agenda",
    title: "Build your agenda,",
    accent: "one drag at a time.",
    description:
      "See the whole program by day, by room, or by conflict. Double-book a room or a speaker and it tells you the moment you drop the talk.",
    icon: RiCalendarScheduleLine,
    shot: "agenda",
    link: { label: "Open the agenda", to: "/login" },
  },
  {
    eyebrow: "Speaker portal",
    title: "Give every speaker",
    accent: "their own portal.",
    description:
      "One link, no password. Speakers see their talks, keep their bio and photo up to date, and work through a checklist of what you still need from them.",
    icon: RiUserVoiceLine,
    shot: "portal",
    link: { label: "Open the speaker portal", href: DEMO_PORTAL_URL },
  },
  {
    eyebrow: "Public program",
    title: "Publish your program",
    accent: "when you're ready.",
    description:
      "A public program with a page for every talk and every speaker, a personal itinerary for each attendee, and calendar files that just work.",
    icon: RiGlobalLine,
    shot: "program",
    link: { label: "See a published program", href: DEMO_PROGRAM_URL },
  },
]

export function FeatureSections() {
  return (
    <MarketingSection id={SECTION_IDS.product}>
      <SectionIntro
        icon={RiLayoutGridLine}
        eyebrow="The product"
        title="From first proposal to final schedule."
        accent="All in one place."
        description="Four jobs, one tool: collect the proposals, review and decide, build the agenda, and keep your speakers informed."
      />

      <ShowcaseBlock />

      <div className="mt-20 space-y-20 sm:mt-28 sm:space-y-28">
        {FEATURES.map((feature, index) => (
          <FeatureRowBlock
            key={feature.eyebrow}
            feature={feature}
            flipped={index % 2 === 1}
          />
        ))}
      </div>
    </MarketingSection>
  )
}

/**
 * Attio's signature block: a bordered container whose top half explains the
 * shape of the product in four short columns, and whose bottom half is the real
 * screenshot running off the edge.
 */
function ShowcaseBlock() {
  return (
    <Tabs defaultValue="form" className="mt-10 gap-0 overflow-hidden rounded-2xl border border-border/90 bg-card shadow-[0_14px_44px_-28px_rgb(34_31_62/0.2)] sm:mt-12 sm:rounded-[1.5rem]">
      <TabsList aria-label="Explore the product" variant="line" className="grid w-full grid-cols-2 gap-1.5 rounded-none bg-card p-2 group-data-horizontal/tabs:h-auto sm:p-3 lg:grid-cols-4">
        {PILLARS.map((pillar) => (
          <TabsTrigger
            key={pillar.shot}
            value={pillar.shot}
            className="group/pillar h-full flex-col items-start justify-start gap-3 rounded-xl border border-transparent p-3 text-left whitespace-normal after:hidden hover:bg-muted/50 data-active:border-primary-border data-active:bg-primary-surface/65 sm:p-4 lg:p-5"
          >
            <span className="flex size-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-xs group-data-[active]/pillar:border-primary-border group-data-[active]/pillar:text-primary">
              <pillar.icon size={19} aria-hidden />
            </span>
            <span className="font-heading text-base font-medium text-foreground sm:text-[17px]">{pillar.title}</span>
            <span className="hidden text-base font-normal leading-relaxed text-muted-foreground sm:block">
              {pillar.description}
            </span>
          </TabsTrigger>
        ))}
      </TabsList>
      {PILLARS.map((pillar) => (
        <TabsContent key={pillar.shot} value={pillar.shot} className="border-t border-border/70 bg-[linear-gradient(145deg,var(--primary-surface),var(--background)_48%,white)] px-3 pt-4 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500 sm:px-8 sm:pt-8">
          <p className="mb-4 text-base leading-relaxed text-muted-foreground sm:hidden">{pillar.description}</p>
          <ProductShot variant={pillar.shot} crop="top" className="rounded-b-none" />
        </TabsContent>
      ))}
    </Tabs>
  )
}

function FeatureRowBlock({
  feature,
  flipped,
}: {
  feature: FeatureRow
  flipped: boolean
}) {
  const preview = <ProductShot variant={feature.shot} className="motion-safe:transition-[transform,box-shadow] motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover/feature:-translate-y-1 group-hover/feature:shadow-[0_22px_52px_-24px_rgb(34_31_62/0.34)]" />
  const previewLinkClass = "block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
  return (
    <div className="group/feature grid items-center gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14">
      <div className={cn(flipped && "lg:order-2")}>
        <div className="flex items-center gap-2.5">
          <span className="flex size-10 items-center justify-center rounded-xl border border-primary-border bg-primary-surface text-primary shadow-xs">
            <feature.icon size={19} aria-hidden />
          </span>
          <p className="text-base font-medium text-muted-foreground">
            {feature.eyebrow}
          </p>
        </div>

        <h3
          className={cn(
            DISPLAY_HEADING,
            "mt-5 text-[1.65rem] leading-[1.12] text-balance sm:text-[2.15rem]"
          )}
        >
          <MarketingHeading title={feature.title} accent={feature.accent} />
        </h3>
        <MarketingText className="mt-4 text-lg leading-relaxed text-pretty text-muted-foreground sm:text-[19px]" delay={0.26}>
          {feature.description}
        </MarketingText>

        {/* href links point into the seeded demo world — demo builds only.
            The /login link works on any deployment and always renders. */}
        {feature.link.to ? (
          <div className="mt-6">
            <Link to={feature.link.to} className={LINK_CLASS}>
              {feature.link.label}
              <RiArrowRightLine size={15} aria-hidden className="motion-safe:transition-transform motion-safe:group-hover/feature:translate-x-1" />
            </Link>
          </div>
        ) : DEMO_MODE ? (
          <div className="mt-6">
            <a href={feature.link.href} className={LINK_CLASS}>
              {feature.link.label}
              <RiArrowRightLine size={15} aria-hidden className="motion-safe:transition-transform motion-safe:group-hover/feature:translate-x-1" />
            </a>
          </div>
        ) : null}
      </div>

      <div className={cn("rounded-2xl border border-border/70 bg-[linear-gradient(145deg,var(--primary-surface),var(--background)_55%,white)] p-2.5 sm:p-4", flipped && "lg:order-1")}>
        {feature.link.to ? (
          <Link to={feature.link.to} aria-label={`Preview ${feature.eyebrow.toLowerCase()}`} className={previewLinkClass}>{preview}</Link>
        ) : DEMO_MODE ? (
          <a href={feature.link.href} aria-label={`Preview ${feature.eyebrow.toLowerCase()}`} className={previewLinkClass}>{preview}</a>
        ) : preview}
      </div>
    </div>
  )
}
