import type React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame, useVideoConfig, type InteractivitySchema } from "remotion";
import { Backdrop, center, useFadeOut } from "../parts";
import { clamp, color, easeOut, font } from "../theme";

type Props = { readonly english: string; readonly french: string };

const LanguagesInner: React.FC<Props> = ({ english, french }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const swap = 1.9 * fps;
  const out = useFadeOut(durationInFrames - 14);
  const word = (at: number, leave: number | null) => ({
    opacity: interpolate(frame, [at, at + 14], [0, 1], clamp) * (leave === null ? 1 : interpolate(frame, [leave, leave + 12], [1, 0], clamp)),
    translate: `0px ${interpolate(frame, [at, at + 22], [50, 0], { ...clamp, easing: easeOut }) - (leave === null ? 0 : interpolate(frame, [leave, leave + 16], [0, 50], { ...clamp, easing: easeOut }))}px`,
  });
  return (
    <>
      <Backdrop glow={color.mint} />
      <AbsoluteFill style={{ ...center, opacity: out }}>
        <div style={{ position: "relative", height: 200, width: "100%" }}>
          <div style={{ position: "absolute", inset: 0, fontFamily: font.display, fontSize: 168, fontWeight: 300, letterSpacing: "-0.04em", color: color.ink, ...word(6, swap) }}>{english}</div>
          <div style={{ position: "absolute", inset: 0, fontFamily: font.display, fontStyle: "italic", fontSize: 168, fontWeight: 300, letterSpacing: "-0.04em", color: color.mint, ...word(swap + 8, null) }}>
            {french}
          </div>
        </div>
      </AbsoluteFill>
    </>
  );
};

const schema = {
  english: { type: "string", default: "In English.", description: "English" },
  french: { type: "string", default: "Et en français.", description: "French" },
} as const satisfies InteractivitySchema;

export const Languages = Interactive.withSchema({ Component: LanguagesInner, componentName: "Languages", schema, wrapInSequence: true, layout: "absolute-fill" });
