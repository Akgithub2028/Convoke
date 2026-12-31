import { Link } from "@tanstack/react-router"
import { RiArrowRightLine } from "@remixicon/react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { TextReveal } from "@/components/interactions"
import { HeroVideoShot } from "@/components/marketing/hero-video"
import { DISPLAY_HEADING, GridBackdrop, MarketingText } from "@/components/marketing/section"
import { SECTION_IDS } from "@/components/marketing/links"
import { DEMO_MODE } from "@/lib/demo-mode"

/**
 * The fold, composed the way Attio composes theirs (docs/memory/RULES.md #25):
 * one very large tight-tracked headline, ONE line of
 * sub, two buttons, and then the real product filling the width beneath — all
 * sitting on a faint graph-paper wash. The old proof-point row said what the
 * pricing band already says, so it's gone (trim pass, 2026-08-11).
 *
 * The headline arrives word by word before the inline product tour.
 */
export function Hero() {
  return (
    <section className="relative w-full overflow-hidden border-b border-border/70 bg-card pt-14 pb-10 sm:pt-24 sm:pb-16">
      <GridBackdrop />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[38rem] bg-[radial-gradient(ellipse_at_top,var(--primary-surface)_0%,transparent_68%)] opacity-75" />

      <div className="container-page relative">
        <div className="mx-auto flex max-w-[68rem] flex-col items-center text-center">
          <h1
            className={cn(
              DISPLAY_HEADING,
              "text-[2.5rem] leading-[1.04] text-balance sm:text-6xl lg:text-[4.5rem]"
            )}
          >
            <TextReveal text="From first proposal to final agenda." stagger={0.14} maxDuration={2.1} className="block" />{" "}
            <em className="marketing-editorial block text-primary">
              <TextReveal text="Bring it all together." stagger={0.16} maxDuration={2.1} delay={0.8} />
            </em>
          </h1>

          <MarketingText className="mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground sm:text-xl" delay={0.55}>
            Collect proposals, coordinate speakers and build a conflict-free agenda in one collaborative workspace.
          </MarketingText>

          <div className="mt-9 flex w-full flex-col items-stretch justify-center gap-2.5 sm:w-auto sm:flex-row sm:items-center">
            <Link
              to="/login"
              className={buttonVariants({ size: "lg", className: "px-5 text-base" })}
            >
              Get started
              <RiArrowRightLine aria-hidden />
            </Link>
            {DEMO_MODE ? (
              <a
                href={`#${SECTION_IDS.demos}`}
                className={buttonVariants({ variant: "outline", size: "lg", className: "px-5 text-base" })}
              >
                Try the live demo
              </a>
            ) : null}
          </div>
        </div>

        <div className="relative mx-auto mt-12 max-w-[68rem] sm:mt-16">
          <div aria-hidden className="pointer-events-none absolute -inset-x-8 bottom-0 top-20 rounded-[3rem] bg-[radial-gradient(ellipse_at_center,var(--primary-surface-hover),transparent_73%)] blur-3xl" />
          <HeroVideoShot />
        </div>
      </div>
    </section>
  )
}
