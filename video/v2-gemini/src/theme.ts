import { loadFont } from "@remotion/google-fonts/Inter";

const inter = loadFont("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

export const FONT = inter.fontFamily;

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
  red: "#EF4444",
} as const;

export const heading = (size: number): React.CSSProperties => ({
  fontFamily: FONT,
  fontWeight: 700,
  fontSize: size,
  letterSpacing: "-0.035em",
  lineHeight: 1.05,
  color: color.foreground,
});

export const overline = (size = 20): React.CSSProperties => ({
  fontFamily: FONT,
  fontWeight: 600,
  fontSize: size,
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  color: color.primary,
});

export const body = (size = 28): React.CSSProperties => ({
  fontFamily: FONT,
  fontWeight: 400,
  fontSize: size,
  lineHeight: 1.45,
  color: color.muted,
});

export const MARK_VIEWBOX = 24;
export const MARK_PATH = "M4.5 2.5 H8.2 Q10 2.5 10 4.3 V7.4 L12 9.4 L9.4 12 L7.4 10 H4.3 Q2.5 10 2.5 8.2 V4.3 Q2.5 2.5 4.5 2.5 Z"
export const MARK_ROTATIONS = [0, 90, 180, 270] as const
