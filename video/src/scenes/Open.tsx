import type React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame, useVideoConfig, type InteractivitySchema } from "remotion";
import { Backdrop, center, useFadeOut, useRise } from "../parts";
import { clamp, color, easeOut, font, goldText } from "../theme";

type Props = { readonly word: string; readonly line: string };

const OpenInner: React.FC<Props> = ({ word, line }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const sub = useRise(Math.round(2.1 * fps));
  const out = useFadeOut(durationInFrames - 14);
  return (
    <>
      <Backdrop />
      <AbsoluteFill style={{ ...center, opacity: out }}>
        <div
          style={{
            fontFamily: font.display,
            fontWeight: 300,
            fontSize: 300,
            lineHeight: 1,
            letterSpacing: "-0.04em",
            ...goldText,
            backgroundSize: "300% 100%",
            backgroundPosition: `${interpolate(frame, [0, durationInFrames], [100, 0], clamp)}% 0%`,
            opacity: interpolate(frame, [0, 1.4 * fps], [0, 1], { ...clamp, easing: easeOut }),
            scale: interpolate(frame, [0, durationInFrames], [1.08, 1], { ...clamp, easing: easeOut, output: "perceptual-scale" }),
            filter: `blur(${interpolate(frame, [0, 1.4 * fps], [24, 0], { ...clamp, easing: easeOut })}px)`,
            paddingBottom: 20,
          }}
        >
          {word}
        </div>
        <div style={{ fontFamily: font.sans, fontSize: 60, fontWeight: 500, color: color.text, marginTop: 36, letterSpacing: "-0.01em", ...sub }}>{line}</div>
      </AbsoluteFill>
    </>
  );
};

const schema = {
  word: { type: "string", default: "Gold.", description: "Title" },
  line: { type: "string", default: "Everyone wants to trade it.", description: "Line" },
} as const satisfies InteractivitySchema;

export const Open = Interactive.withSchema({ Component: OpenInner, componentName: "Open", schema, wrapInSequence: true, layout: "absolute-fill" });
