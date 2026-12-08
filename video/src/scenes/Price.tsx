import type React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame, useVideoConfig, type InteractivitySchema } from "remotion";
import { tr, type Lang } from "../i18n";
import { Backdrop, center, Eyebrow, useFadeOut, useRise } from "../parts";
import { clamp, color, easeOut, font, goldText } from "../theme";

type Props = { readonly price: string; readonly includes: string; readonly terms: string; readonly lang?: Lang };

/** The keynote price reveal. True to the FAQ: free for now, invite-only. */
const PriceInner: React.FC<Props> = ({ price, includes, terms, lang }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const at = Math.round(0.9 * fps);
  const out = useFadeOut(durationInFrames - 14);
  return (
    <>
      <Backdrop y={45} />
      <AbsoluteFill style={{ ...center, opacity: out }}>
        <Eyebrow style={{ marginBottom: 10, ...useRise(0, 16) }}>{tr(lang, "Price", "Prix")}</Eyebrow>
        <div
          style={{
            fontFamily: font.display,
            fontSize: 360,
            fontWeight: 300,
            lineHeight: 1,
            letterSpacing: "-0.05em",
            ...goldText,
            backgroundSize: "250% 100%",
            backgroundPosition: `${interpolate(frame, [at, durationInFrames], [100, 0], clamp)}% 0%`,
            opacity: interpolate(frame, [at, at + 20], [0, 1], clamp),
            scale: interpolate(frame, [at, at + 1.1 * fps], [1.35, 1], { ...clamp, easing: easeOut, output: "perceptual-scale" }),
            filter: `blur(${interpolate(frame, [at, at + 24], [30, 0], { ...clamp, easing: easeOut })}px)`,
            paddingBottom: 24,
          }}
        >
          {price}
        </div>
        <div style={{ fontFamily: font.sans, fontSize: 52, fontWeight: 500, color: color.ink, marginTop: 12, ...useRise(Math.round(2.2 * fps)) }}>{includes}</div>
        <div style={{ fontFamily: font.display, fontStyle: "italic", fontSize: 64, color: color.mint, marginTop: 20, ...useRise(Math.round(3.3 * fps)) }}>{terms}</div>
      </AbsoluteFill>
    </>
  );
};

const schema = {
  price: { type: "string", default: "$0", description: "Price" },
  includes: { type: "string", default: "Every lesson. Every drill. Professor Aurel.", description: "Includes" },
  terms: { type: "string", default: "Free, for now. By invitation only.", description: "Terms" },
} as const satisfies InteractivitySchema;

export const Price = Interactive.withSchema({ Component: PriceInner, componentName: "Price", schema, wrapInSequence: true, layout: "absolute-fill" });
