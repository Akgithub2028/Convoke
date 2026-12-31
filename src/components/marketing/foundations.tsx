import {
  RiCheckboxCircleLine,
  RiFlashlightLine,
  RiLockLine,
  RiShieldKeyholeLine,
  RiTeamLine,
  RiTranslate2,
} from "@remixicon/react"
import type { RemixiconComponentType } from "@remixicon/react"

import { MarketingSection, MarketingText, SectionIntro } from "@/components/marketing/section"

interface Foundation {
  title: string
  description: string
  icon: RemixiconComponentType
}

/**
 * The boring-but-important stuff, said in plain words (docs/memory/RULES.md
 * 18f) — a title and at most six words each (trim pass, 2026-08-11).
 */
const FOUNDATIONS: Array<Foundation> = [
  {
    title: "Your whole team",
    description: "Invite colleagues. Everyone works in one place.",
    icon: RiTeamLine,
  },
  {
    title: "Proper sign-in",
    description: "Real accounts, team invites, password resets.",
    icon: RiShieldKeyholeLine,
  },
  {
    title: "Many events, one place",
    description: "Last year's, this year's, next year's.",
    icon: RiCheckboxCircleLine,
  },
  {
    title: "Workspace access",
    description: "Keep events and team permissions organized.",
    icon: RiLockLine,
  },
  {
    title: "Fast everywhere",
    description: "Changes appear instantly, wherever your team is.",
    icon: RiFlashlightLine,
  },
  {
    title: "No jargon",
    description: "Written for event organizers, not IT departments.",
    icon: RiTranslate2,
  },
]

export function Foundations() {
  return (
    <MarketingSection>
      <SectionIntro
        eyebrow="Foundations"
        title="The boring parts,"
        accent="done properly."
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FOUNDATIONS.map((item, index) => (
          <div
            key={item.title}
            className="group/foundation rounded-2xl border border-border/80 bg-card p-5 motion-safe:transition-[border-color,box-shadow,transform] motion-safe:duration-300 motion-safe:hover:-translate-y-0.5 hover:border-primary-border hover:shadow-[0_12px_28px_-22px_rgb(34_31_62/0.35)] sm:p-6"
          >
            <span className="flex size-10 items-center justify-center rounded-xl border border-border bg-muted/40 text-muted-foreground transition-colors group-hover/foundation:border-primary-border group-hover/foundation:bg-primary-surface group-hover/foundation:text-primary">
              <item.icon size={20} aria-hidden />
            </span>
            <h3 className="mt-4 font-heading text-lg font-medium tracking-tight text-foreground">
              {item.title}
            </h3>
            <MarketingText className="mt-2 text-base leading-relaxed text-muted-foreground sm:text-[17px]" delay={(index % 3) * 0.09}>
              {item.description}
            </MarketingText>
          </div>
        ))}
      </div>
    </MarketingSection>
  )
}
