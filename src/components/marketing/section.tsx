import type { RemixiconComponentType } from "@remixicon/react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { TextReveal } from "@/components/interior/text-reveal"

/**
 * Layout primitives for the marketing homepage.
 *
 * `MarketingSection` owns the page rhythm (max width, horizontal padding,
 * vertical spacing, sticky-nav scroll offset) so every band on the landing page
 * lines up on the same grid; `SectionIntro` owns the glyph/title/description
 * stack. Every band on the page goes through these two — no bespoke wrappers.
 *
 * The visual language is Attio's (docs/memory/RULES.md #25): white bands,
 * hairline rules instead of boxes, one very large tight-tracked heading per
 * band, muted supporting copy, and generous air between sections.
 */

/**
 * The display type for this page: tight tracking, tight leading, semibold —
 * Attio's headline voice. Kept as a constant rather than a global utility so
 * the marketing pass never reaches into `src/styles.css`.
 */
export const DISPLAY_HEADING =
  "font-heading font-semibold tracking-[-0.04em] text-foreground"

/** A single contrasting editorial phrase, with each clause revealed in turn. */
export function MarketingHeading({ title, accent, accentClassName }: {
  title: string
  accent?: string
  accentClassName?: string
}) {
  return (
    <>
      <TextReveal text={title} stagger={0.10} maxDuration={1.7} />
      {accent ? (
        <>
          {" "}<em className={cn("marketing-editorial text-muted-foreground", accentClassName)}>
            <TextReveal text={accent} stagger={0.12} maxDuration={1.8} delay={0.28} />
          </em>
        </>
      ) : null}
    </>
  )
}

/** Supporting prose rises as a single readable block rather than animating
 * every word of longer descriptions. */
export function MarketingText({ children, className, delay = 0.12 }: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const reduced = useReducedMotion()
  return (
    <motion.p
      className={cn("marketing-copy-reveal", className)}
      initial={reduced ? false : { opacity: 0.6, y: 6 }}
      animate={reduced ? { opacity: 1, y: 0 } : undefined}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={reduced ? { duration: 0 } : { duration: 0.75, delay, ease: [0.23, 1, 0.32, 1] }}
    >
      {children}
    </motion.p>
  )
}

export interface MarketingSectionProps extends React.ComponentProps<"section"> {
  /** `muted` paints the band on the page background instead of white. */
  tone?: "default" | "muted"
  /** Vertical rhythm. `tight` is for strips (logo row), `default` for bands. */
  spacing?: "default" | "tight"
  /** Bottom hairline. Off for the last band before the footer. */
  bordered?: boolean
  containerClassName?: string
}

const SPACING = {
  default: "py-16 sm:py-24",
  tight: "py-10 sm:py-14",
} as const

export function MarketingSection({
  tone = "default",
  spacing = "default",
  bordered = true,
  className,
  containerClassName,
  children,
  ...props
}: MarketingSectionProps) {
  return (
    <section
      className={cn(
        "w-full scroll-mt-16",
        SPACING[spacing],
        tone === "muted" ? "bg-background" : "bg-card",
        bordered && "border-b border-border/70",
        className
      )}
      {...props}
    >
      {/* One width for every band — `--container-page` (docs/memory/RULES.md #20e). */}
      <div className={cn("container-page", containerClassName)}>{children}</div>
    </section>
  )
}

export interface SectionIntroProps {
  /**
   * Attio sets a small outlined glyph to the left of the heading rather than a
   * coloured tile — neutral chrome, colour saved for data (RULES.md #22).
   */
  icon?: RemixiconComponentType
  eyebrow?: string
  title: string
  accent?: string
  description?: React.ReactNode
  align?: "start" | "center"
  className?: string
}

export function SectionIntro({
  icon: Icon,
  eyebrow,
  title,
  accent,
  description,
  align = "start",
  className,
}: SectionIntroProps) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className
      )}
    >
      {Icon || eyebrow ? (
        <div
          className={cn(
            "mb-5 flex items-center gap-2.5",
            align === "center" && "justify-center"
          )}
        >
          {Icon ? (
            <span className="flex size-10 items-center justify-center rounded-xl border border-primary-border bg-primary-surface text-primary shadow-xs">
              <Icon size={19} aria-hidden />
            </span>
          ) : null}
          {eyebrow ? (
            <p className="text-base font-medium tracking-tight text-muted-foreground">
              {eyebrow}
            </p>
          ) : null}
        </div>
      ) : null}

      <h2
        className={cn(
          DISPLAY_HEADING,
          "text-3xl leading-[1.08] text-balance sm:text-4xl lg:text-[2.9rem]"
        )}
      >
        <MarketingHeading title={title} accent={accent} />
      </h2>

      {description ? (
        <MarketingText className="mt-4 text-lg leading-relaxed text-pretty text-muted-foreground sm:text-xl" delay={0.32}>
          {description}
        </MarketingText>
      ) : null}
    </div>
  )
}

/**
 * The faint graph-paper wash behind the hero — Attio's signature backdrop.
 * Two hairline gradients on the border token, fading out before the fold ends.
 */
export function GridBackdrop({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 select-none",
        "[background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)]",
        "[background-size:72px_72px] opacity-50",
        "[mask-image:radial-gradient(120%_90%_at_50%_0%,black_5%,transparent_75%)]",
        className
      )}
    />
  )
}
