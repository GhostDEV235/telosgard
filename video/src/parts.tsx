import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, color, easeOut, font } from "./theme";

/** The stage: near-black with a slow, soft glow, like a keynote hall. */
export const Backdrop: React.FC<{ glow?: string; x?: number; y?: number }> = ({ glow = color.gold, x = 50, y = 40 }) => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 600], [0, 6], clamp);
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `radial-gradient(ellipse 70% 60% at ${x + drift}% ${y}%, ${glow}22 0%, ${color.bg}55 45%, ${color.night} 80%)`,
        backgroundColor: color.night,
      }}
    />
  );
};

/** Fade and rise in: the keynote reveal. `at` is the start frame. */
export const useRise = (at: number, distance = 40, length?: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const len = length ?? Math.round(0.9 * fps);
  return {
    opacity: interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: easeOut }),
    translate: interpolate(frame, [at, at + len], [`0px ${distance}px`, "0px 0px"], { ...clamp, easing: easeOut }),
    filter: `blur(${interpolate(frame, [at, at + len], [12, 0], { ...clamp, easing: easeOut })}px)`,
  } as const;
};

/** Fade out near a scene's end, so cuts feel calm. */
export const useFadeOut = (from: number, length = 12) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [from, from + length], [1, 0], clamp);
};

export const Eyebrow: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div
    style={{
      fontFamily: font.sans,
      fontSize: 30,
      fontWeight: 600,
      letterSpacing: "0.16em",
      textTransform: "uppercase",
      color: color.gold,
      ...style,
    }}
  >
    {children}
  </div>
);

/** The Telosgard mark from landing/site/favicon.svg, recoloured. */
export const Mark: React.FC<{ size: number; ring?: string; peak?: string }> = ({ size, ring = color.gold, peak = color.night }) => (
  <svg width={size} height={size} viewBox="0 0 1024 1024">
    <circle cx="512" cy="512" r="389.12" fill={ring} />
    <path d="M323.34 722.12 L512 255.18 L700.66 722.12 L604.13 722.12 L512 494.09 L419.87 722.12 Z" fill={peak} />
  </svg>
);

export const center: React.CSSProperties = {
  justifyContent: "center",
  alignItems: "center",
  textAlign: "center",
  paddingLeft: 140,
  paddingRight: 140,
};
