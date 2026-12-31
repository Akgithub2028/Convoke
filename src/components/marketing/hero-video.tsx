import { useEffect, useRef, useState } from "react"
import { RiPauseLine, RiPlayFill } from "@remixicon/react"

import { BrowserChrome } from "@/components/marketing/product-shot"
import { PRODUCT_APP_HOST } from "@/components/marketing/links"
import { Button } from "@/components/ui/button"

/** The real, captioned product tour plays inline in the same window frame as
 * the product screenshots. The viewer can pause it at any time. */
export function HeroVideoShot() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (!preference.matches) void video.play().catch(() => undefined)

    const pauseForReducedMotion = (event: MediaQueryListEvent) => {
      if (event.matches) video.pause()
    }
    preference.addEventListener("change", pauseForReducedMotion)
    return () => preference.removeEventListener("change", pauseForReducedMotion)
  }, [])

  function togglePlayback() {
    const video = videoRef.current
    if (!video) return
    if (video.paused) void video.play().catch(() => undefined)
    else video.pause()
  }

  return (
    <figure className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-[0_28px_72px_-24px_rgb(34_31_62/0.27)] sm:rounded-[1.25rem]">
      <BrowserChrome
        url={`${PRODUCT_APP_HOST}/app`}
        actions={
          <div className="flex items-center gap-2">
            <span className="hidden text-xs font-medium text-muted-foreground sm:inline">
              Product tour
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={togglePlayback}
              aria-label={playing ? "Pause product video" : "Play product video"}
              title={playing ? "Pause product video" : "Play product video"}
            >
              {playing ? <RiPauseLine aria-hidden /> : <RiPlayFill aria-hidden />}
            </Button>
          </div>
        }
      />
      <video
        ref={videoRef}
        src="/hero-demo.mp4"
        poster="/screenshots/dashboard.png"
        muted
        loop
        playsInline
        preload="auto"
        aria-label="Convoke product demo showing the organizer and speaker workflows"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="block aspect-[8/5] w-full bg-muted object-contain"
      />
    </figure>
  )
}
