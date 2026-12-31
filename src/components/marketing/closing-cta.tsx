import { Link } from "@tanstack/react-router"
import { RiArrowRightLine } from "@remixicon/react"
import type { CSSProperties } from "react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { DISPLAY_HEADING, MarketingHeading, MarketingText } from "@/components/marketing/section"
import { SECTION_IDS } from "@/components/marketing/links"
import { DEMO_MODE } from "@/lib/demo-mode"

// Seeded positions keep the star field identical on the server and browser.
function createParticles() {
  let seed = 1729
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  return Array.from({ length: 260 }, (_, index) => {
    const bright = index % 13 === 0
    const size = (bright ? 1.8 + random() * 0.8 : 0.8 + random() ** 2 * 1.45).toFixed(2)
    return {
      index,
      bright,
      twinkle: index % 4 === 0,
      style: {
        left: `${(random() * 100).toFixed(2)}%`,
        top: `${(random() * 100).toFixed(2)}%`,
        width: `${size}px`,
        height: `${size}px`,
        "--particle-opacity": (bright ? 0.52 + random() * 0.18 : 0.18 + random() * 0.38).toFixed(2),
        "--particle-duration": `${(3.5 + random() * 4).toFixed(2)}s`,
        "--particle-delay": `${(-random() * 8).toFixed(2)}s`,
      } as CSSProperties,
    }
  })
}

const PARTICLES = createParticles()

export function ClosingCta() {
  return (
    // Asymmetric padding: the band lost a line in the trim pass, so the bottom
    // is pulled in to keep the gap to the footer rule looking deliberate.
    <section className="marketing-dark-surface relative w-full overflow-hidden pt-20 pb-16 sm:pt-28 sm:pb-24">
      <div aria-hidden className="marketing-particles">
        {PARTICLES.map(({ index, bright, twinkle, style }) => (
          <span key={index} className={cn("marketing-particle", index % 2 === 1 && "max-sm:hidden")} data-bright={bright ? "" : undefined} data-twinkle={twinkle ? "" : undefined} style={style} />
        ))}
      </div>

      <div className="container-page relative flex flex-col items-center text-center">
        <h2
          className={cn(
            DISPLAY_HEADING,
            "max-w-3xl text-3xl leading-[1.08] text-balance text-white sm:text-4xl lg:text-[3.25rem]"
          )}
        >
          <MarketingHeading title="Ready to open your" accent="call for papers?" accentClassName="text-[#ded6f8]" />
        </h2>
        <MarketingText className="mt-5 max-w-2xl text-lg leading-relaxed sm:text-xl text-pretty text-white/80" delay={0.28}>
          Bring your proposals, speakers and program together in one workspace.
        </MarketingText>

        <div className="mt-9 flex w-full flex-col items-stretch justify-center gap-2.5 sm:w-auto sm:flex-row sm:items-center">
          <Link to="/login" className={buttonVariants({ size: "lg", className: "border-white/15 px-5 text-base shadow-md motion-safe:transition-transform motion-safe:hover:-translate-y-0.5" })}>
            Get started
            <RiArrowRightLine aria-hidden />
          </Link>
          {DEMO_MODE ? (
            <a
              href={`#${SECTION_IDS.demos}`}
              className={buttonVariants({ variant: "outline", size: "lg", className: "border-white/30 bg-white/5 px-5 text-base text-white hover:bg-white/10 hover:text-white motion-safe:transition-transform motion-safe:hover:-translate-y-0.5" })}
            >
              Try the live demo
            </a>
          ) : null}
        </div>
      </div>
    </section>
  )
}
