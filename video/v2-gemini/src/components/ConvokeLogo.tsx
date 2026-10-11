import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { color, MARK_PATH, MARK_ROTATIONS, MARK_VIEWBOX } from "../theme";

export const ConvokeMark: React.FC<{
  size: number;
  delay?: number;
  tint?: string;
}> = ({ size, delay = 0, tint = color.primary }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <svg width={size} height={size} viewBox={`0 0 ${MARK_VIEWBOX} ${MARK_VIEWBOX}`}>
      {MARK_ROTATIONS.map((rotation, i) => {
        const appear = spring({
          frame: frame - delay - i * 4,
          fps,
          config: { damping: 16, stiffness: 120, mass: 0.7 },
        })
        const slide = interpolate(appear, [0, 1], [-4, 0])
        return (
          <path
            key={rotation}
            d={MARK_PATH}
            transform={`rotate(${rotation} 12 12) translate(${slide} ${slide})`}
            fill={tint}
            opacity={appear}
          />
        )
      })}
    </svg>
  );
};
