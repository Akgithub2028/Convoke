import { useState } from "react"
import {
  RiArrowRightLine,
  RiBuilding2Line,
  RiCodeSSlashLine,
  RiCommunityLine,
  RiGraduationCapLine,
  RiGroupLine,
  RiLightbulbFlashLine,
  RiPresentationLine,
  RiTeamLine,
} from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { MarketingHeading, MarketingSection } from "@/components/marketing/section"
import { SECTION_IDS } from "@/components/marketing/links"

const EVENT_TYPES = [
  { label: "Developer conferences", icon: RiCodeSSlashLine, detail: "Collect technical talks, route them by track, and give reviewers a clear scoring workflow." },
  { label: "Community meetups", icon: RiCommunityLine, detail: "Invite speakers from Discord, coordinate their talks in Convoke and share an up-to-date program with your community." },
  { label: "Company summits", icon: RiBuilding2Line, detail: "Bring internal teams and invited guests together across rooms, tracks, and a shared agenda." },
  { label: "Academic symposia", icon: RiGraduationCapLine, detail: "Collect abstracts, coordinate multi-round evaluation, and build a program around your accepted work." },
  { label: "Hackathons", icon: RiLightbulbFlashLine, detail: "Plan workshops, coordinate mentors and judges, and keep every scheduled activity in one place." },
  { label: "User groups", icon: RiGroupLine, detail: "Organize a recurring speaker lineup, share event details and keep your program easy to find." },
  { label: "Workshop series", icon: RiPresentationLine, detail: "Manage facilitators, session formats, room assignments and materials across multiple events." },
  { label: "Unconferences", icon: RiTeamLine, detail: "Collect participant-led session ideas and turn them into a flexible schedule you can update live." },
]

export function ProofStrip() {
  const [selected, setSelected] = useState(0)
  const eventType = EVENT_TYPES[selected]

  return (
    <MarketingSection spacing="tight" className="bg-card">
      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
        <h2 className="font-heading text-xl font-medium tracking-tight text-foreground sm:text-2xl">
          <MarketingHeading title="Made for the people" accent="who run events." />
        </h2>
        <div aria-label="Event types" className="mt-6 flex flex-wrap justify-center gap-2.5">
          {EVENT_TYPES.map((item, index) => (
            <Button
              key={item.label}
              type="button"
              variant="outline"
              size="sm"
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
              className={cn(
                "h-auto min-h-11 rounded-full px-4 py-2 text-base motion-safe:transition-[transform,background-color,border-color,box-shadow] motion-safe:duration-200 motion-safe:hover:-translate-y-0.5",
                selected === index && "border-primary-border bg-primary-surface text-primary shadow-sm hover:bg-primary-surface-hover",
              )}
            >
              <item.icon aria-hidden />
              {item.label}
            </Button>
          ))}
        </div>
        <div className="mt-6 flex w-full max-w-4xl flex-col items-center gap-3 rounded-xl border border-border/70 bg-muted/30 px-5 py-4 text-left sm:flex-row sm:justify-between">
          <div key={eventType.label} aria-live="polite" className="flex items-start gap-3 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-primary-border bg-primary-surface text-primary">
              <eventType.icon size={19} aria-hidden />
            </span>
            <div>
              <p className="font-heading text-base font-medium text-foreground">{eventType.label}</p>
              <p className="mt-1 text-base leading-relaxed text-muted-foreground sm:text-[17px]">{eventType.detail}</p>
            </div>
          </div>
          <a href={`#${SECTION_IDS.product}`} className="group inline-flex shrink-0 items-center gap-1.5 rounded-sm text-base font-medium text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
            Explore the product
            <RiArrowRightLine size={16} aria-hidden className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
          </a>
        </div>
      </div>
    </MarketingSection>
  )
}
