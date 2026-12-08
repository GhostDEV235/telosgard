import type React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame, useVideoConfig, type InteractivitySchema } from "remotion";
import { Backdrop, center, Mark, useFadeOut, useRise } from "../parts";
import { clamp, color, easeOut, font } from "../theme";

type Props = { readonly brand: string; readonly line: string; readonly accent: string };

const IntroInner: React.FC<Props> = ({ brand, line, accent }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const nameIn = useRise(Math.round(0.9 * fps), 30);
  const lineIn = useRise(Math.round(1.8 * fps));
  const accentIn = useRise(Math.round(2.5 * fps));
  const out = useFadeOut(durationInFrames - 14);
  return (
    <>
      <Backdrop y={36} />
      <AbsoluteFill style={{ ...center, opacity: out }}>
        <div
          style={{
            opacity: interpolate(frame, [0, 0.8 * fps], [0, 1], clamp),
            scale: interpolate(frame, [0, 1.2 * fps], [0.6, 1], { ...clamp, easing: easeOut, output: "perceptual-scale" }),
            rotate: interpolate(frame, [0, 1.2 * fps], ["-12deg", "0deg"], { ...clamp, easing: easeOut }),
            filter: `drop-shadow(0 0 ${interpolate(frame, [0, 1.6 * fps], [0, 60], clamp)}px ${color.gold}66)`,
          }}
        >
          <Mark size={190} />
        </div>
        <div style={{ fontFamily: font.display, fontSize: 150, fontWeight: 400, letterSpacing: "-0.03em", color: color.ink, marginTop: 34, lineHeight: 1, ...nameIn }}>{brand}</div>
        <div style={{ fontFamily: font.sans, fontSize: 60, fontWeight: 500, color: color.text, marginTop: 40, ...lineIn }}>{line}</div>
        <div style={{ fontFamily: font.display, fontStyle: "italic", fontSize: 64, color: color.mint, marginTop: 10, ...accentIn }}>{accent}</div>
      </AbsoluteFill>
    </>
  );
};

const schema = {
  brand: { type: "string", default: "Telosgard", description: "Brand" },
  line: { type: "string", default: "Learn to trade gold.", description: "Line" },
  accent: { type: "string", default: "A few calm minutes at a time.", description: "Accent" },
} as const satisfies InteractivitySchema;

export const Intro = Interactive.withSchema({ Component: IntroInner, componentName: "Intro", schema, wrapInSequence: true, layout: "absolute-fill" });
