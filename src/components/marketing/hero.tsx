import { Link } from "@tanstack/react-router"
import { RiArrowRightLine } from "@remixicon/react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { TextReveal } from "@/components/interactions"
import { HeroVideoShot } from "@/components/marketing/hero-video"
import { DISPLAY_HEADING, GridBackdrop } from "@/components/marketing/section"
import { SECTION_IDS } from "@/components/marketing/links"
import { DEMO_MODE } from "@/lib/demo-mode"

/**
 * The fold, composed the way Attio composes theirs (docs/memory/RULES.md #25):
 * one very large tight-tracked headline, ONE line of
 * sub, two buttons, and then the real product filling the width beneath — all
 * sitting on a faint graph-paper wash. The old proof-point row said what the
 * pricing band already says, so it's gone (trim pass, 2026-08-11).
 *
 * The headline arrives word by word (`TextReveal`); the primary CTA is the
 * house flat button (press-depth retired — Aayaann, 2026-08-11: "looks a bit
 * odd"). Nothing else on this page moves on its own.
 */
export function Hero() {
  return (
    <section className="relative w-full overflow-hidden border-b border-border/70 bg-card pt-16 pb-0 sm:pt-24">
      <GridBackdrop />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(ellipse_at_top,var(--primary-surface)_0%,transparent_68%)] opacity-80" />

      <div className="container-page relative">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <h1
            className={cn(
              DISPLAY_HEADING,
              "text-[2.5rem] leading-[1.02] text-balance sm:text-6xl lg:text-[4.25rem]"
            )}
          >
            <TextReveal text="From first proposal to final agenda." />{" "}
            <span className="text-muted-foreground">
              <TextReveal text="Bring it all together." />
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
            Collect proposals, coordinate speakers and build a conflict-free agenda in one collaborative workspace.
          </p>

          <div className="mt-9 flex w-full flex-col items-stretch justify-center gap-2.5 sm:w-auto sm:flex-row sm:items-center">
            <Link
              to="/login"
              className={buttonVariants({ size: "lg", className: "px-5" })}
            >
              Get started
              <RiArrowRightLine aria-hidden />
            </Link>
            {DEMO_MODE ? (
              <a
                href={`#${SECTION_IDS.demos}`}
                className={buttonVariants({ variant: "outline", size: "lg", className: "px-5" })}
              >
                Try the live demo
              </a>
            ) : null}
          </div>
        </div>

        {/*
         * The shot runs off the bottom of the fold — you see enough to know it's
         * a real product and scroll to see the rest. Attio's exact move.
         */}
        <div className="mt-14 sm:mt-20">
          <HeroVideoShot />
        </div>
      </div>
    </section>
  )
}
