import type React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame, useVideoConfig, type InteractivitySchema } from "remotion";
import { Backdrop, useFadeOut } from "../parts";
import { clamp, color, easeOut, font } from "../theme";

type Props = { readonly first: string; readonly second: string; readonly third: string };

/** Three short lines, each landing on a beat; the earlier ones dim as the next arrives. */
const PrinciplesInner: React.FC<Props> = ({ first, second, third }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const out = useFadeOut(durationInFrames - 14);
  const beat = 1.25 * fps;
  const lines = [first, second, third];
  return (
    <>
      <Backdrop />
      <AbsoluteFill style={{ justifyContent: "center", paddingLeft: 220, gap: 10, opacity: out }}>
        {lines.map((l, i) => {
          const at = 6 + i * beat;
          const next = at + beat;
          const isLast = i === lines.length - 1;
          return (
            <div
              key={i}
              style={{
                fontFamily: font.display,
                fontSize: 168,
                fontWeight: 300,
                lineHeight: 1.08,
                letterSpacing: "-0.04em",
                color: isLast ? color.gold : color.ink,
                opacity: interpolate(frame, [at, at + 14], [0, 1], clamp) * (isLast ? 1 : interpolate(frame, [next, next + 14], [1, 0.35], clamp)),
                translate: interpolate(frame, [at, at + 20], ["0px 60px", "0px 0px"], { ...clamp, easing: easeOut }),
                filter: `blur(${interpolate(frame, [at, at + 20], [14, 0], { ...clamp, easing: easeOut })}px)`,
              }}
            >
              {l}
            </div>
          );
        })}
      </AbsoluteFill>
    </>
  );
};

const schema = {
  first: { type: "string", default: "No signals.", description: "First" },
  second: { type: "string", default: "No hype.", description: "Second" },
  third: { type: "string", default: "No broker deals.", description: "Third" },
} as const satisfies InteractivitySchema;

export const Principles = Interactive.withSchema({ Component: PrinciplesInner, componentName: "Principles", schema, wrapInSequence: true, layout: "absolute-fill" });
