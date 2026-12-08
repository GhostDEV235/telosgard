import type React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame, useVideoConfig, type InteractivitySchema } from "remotion";
import { tr, type Lang } from "../i18n";
import { Backdrop, center, Eyebrow, useFadeOut, useRise } from "../parts";
import { clamp, color, easeOut, font } from "../theme";

type Props = { readonly line: string; readonly source: string; readonly turn: string; readonly lang?: Lang };

const ProblemInner: React.FC<Props> = ({ line, source, turn, lang }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const low = Math.round(interpolate(frame, [0.4 * fps, 2.2 * fps], [0, 74], { ...clamp, easing: easeOut }));
  const high = useRise(Math.round(2.2 * fps), 0, 18);
  const lineIn = useRise(Math.round(2.8 * fps));
  const srcIn = useRise(Math.round(3.4 * fps), 10);
  const first = interpolate(frame, [4.9 * fps, 5.4 * fps], [1, 0], clamp);
  const turnIn = useRise(Math.round(5.5 * fps));
  const out = useFadeOut(durationInFrames - 14);
  return (
    <>
      <Backdrop glow={color.down} y={45} />
      <AbsoluteFill style={{ ...center, opacity: first * out }}>
        <Eyebrow style={{ color: color.down, marginBottom: 28, ...useRise(4, 20) }}>{tr(lang, "The honest number", "Le chiffre honnête")}</Eyebrow>
        <div style={{ fontFamily: font.display, fontWeight: 300, fontSize: 280, lineHeight: 1, letterSpacing: "-0.04em", color: color.ink, fontVariantNumeric: "tabular-nums" }}>
          {low}
          <span style={{ ...high, display: "inline-block" }}>–89</span>{lang === "fr" ? "\u202f%" : "%"}
        </div>
        <div style={{ fontFamily: font.sans, fontSize: 60, fontWeight: 500, color: color.text, marginTop: 34, ...lineIn }}>{line}</div>
        <div style={{ fontFamily: font.sans, fontSize: 26, color: color.muted, marginTop: 30, ...srcIn }}>{source}</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ ...center, opacity: out }}>
        <div style={{ fontFamily: font.display, fontStyle: "italic", fontWeight: 300, fontSize: 150, lineHeight: 1.05, letterSpacing: "-0.03em", color: color.ink, maxWidth: 1500, ...turnIn }}>{turn}</div>
      </AbsoluteFill>
    </>
  );
};

const schema = {
  line: { type: "string", default: "of retail CFD accounts lose money.", description: "Line" },
  source: { type: "string", default: "Source: ESMA, analysis of retail CFD accounts in the EU", description: "Source" },
  turn: { type: "string", default: "Guessing is expensive.", description: "Turn" },
} as const satisfies InteractivitySchema;

export const Problem = Interactive.withSchema({ Component: ProblemInner, componentName: "Problem", schema, wrapInSequence: true, layout: "absolute-fill" });
