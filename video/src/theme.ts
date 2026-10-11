/**
 * The Convoke design system, verbatim from `src/styles.css` and
 * `src/components/brand/assets.ts` in the app — the video must look like the
 * same designer made it (Attio-neutral chrome, indigo only where it means
 * something, Inter, light mode).
 */
import { loadFont } from "@remotion/google-fonts/Inter"

const inter = loadFont("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
})

export const FONT = inter.fontFamily

export const color = {
  background: "#FAFAFA",
  card: "#FFFFFF",
  foreground: "#17171A",
  muted: "#6E6E76",
  faint: "#9B9BA1",
  border: "#EAEAEC",
  primary: "#5145CD",
  primarySurface: "#F1EFFF",
  green: "#0C8A5A",
} as const

/** Attio-voice display heading: semibold, tight tracking, tight leading. */
export const heading = (size: number): React.CSSProperties => ({
  fontFamily: FONT,
  fontWeight: 600,
  fontSize: size,
  letterSpacing: "-0.032em",
  lineHeight: 1.06,
  color: color.foreground,
})

export const overline = (size = 22): React.CSSProperties => ({
  fontFamily: FONT,
  fontWeight: 600,
  fontSize: size,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  color: color.faint,
})

export const body = (size = 30): React.CSSProperties => ({
  fontFamily: FONT,
  fontWeight: 400,
  fontSize: size,
  lineHeight: 1.45,
  color: color.muted,
})

/** Logo geometry — `MARK_PATH` from src/components/brand/assets.ts. */
export const MARK_VIEWBOX = 24
export const MARK_PATH = "M4.5 2.5 H8.2 Q10 2.5 10 4.3 V7.4 L12 9.4 L9.4 12 L7.4 10 H4.3 Q2.5 10 2.5 8.2 V4.3 Q2.5 2.5 4.5 2.5 Z"
export const MARK_ROTATIONS = [0, 90, 180, 270] as const

export const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1]
