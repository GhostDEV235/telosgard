import type React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame, useVideoConfig, type InteractivitySchema } from "remotion";
import { tr, type Lang } from "../i18n";
import { Backdrop, Eyebrow, useFadeOut, useRise } from "../parts";
import { clamp, color, easeOut, font, goldText } from "../theme";

// The eight stages, as on the landing page (landing/en.toml, landing/fr.toml).
const STAGES = {
  en: ["Foundations", "Sessions & Timing", "What Moves Gold", "Reading the Chart", "Price Action", "Fibonacci & Confluence", "Risk & Psychology", "Plan & Practise"],
  fr: ["Les bases", "Séances et horaires", "Ce qui fait bouger l’or", "Lire le graphique", "Price action", "Fibonacci et confluence", "Risque et psychologie", "Planifier et s’entraîner"],
};

type Props = { readonly big: string; readonly small: string; readonly line: string; readonly lang?: Lang };

const LessonsInner: React.FC<Props> = ({ big, small, line, lang }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const bigIn = useRise(6);
  const smallIn = useRise(Math.round(0.7 * fps));
  const lineIn = useRise(Math.round(1.4 * fps));
  const out = useFadeOut(durationInFrames - 14);
  return (
    <>
      <Backdrop x={30} y={50} />
      <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", paddingLeft: 140, paddingRight: 120, gap: 90, opacity: out }}>
        <div style={{ flex: "0 0 720px" }}>
          <Eyebrow style={{ marginBottom: 26, ...useRise(0, 16) }}>{tr(lang, "The course", "Le cours")}</Eyebrow>
          <div style={{ fontFamily: font.display, fontSize: 170, fontWeight: 300, lineHeight: 0.95, letterSpacing: "-0.04em", ...goldText, ...bigIn }}>{big}</div>
          <div style={{ fontFamily: font.display, fontSize: 84, fontStyle: "italic", color: color.ink, marginTop: 18, ...smallIn }}>{small}</div>
          <div style={{ fontFamily: font.sans, fontSize: 38, lineHeight: 1.45, color: color.text, marginTop: 34, maxWidth: 640, ...lineIn }}>{line}</div>
        </div>
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gridAutoRows: "1fr", gap: 22 }}>
          {STAGES[lang ?? "en"].map((s, i) => {
            const at = Math.round(1.2 * fps + i * 0.22 * fps);
            return (
              <div
                key={s}
                style={{
                  background: `linear-gradient(160deg, ${color.surface}, ${color.bg})`,
                  border: `1.5px solid ${color.line}55`,
                  borderRadius: 26,
                  padding: "24px 28px",
                  opacity: interpolate(frame, [at, at + 0.6 * fps], [0, 1], { ...clamp, easing: easeOut }),
                  translate: interpolate(frame, [at, at + 0.6 * fps], ["0px 50px", "0px 0px"], { ...clamp, easing: easeOut }),
                  scale: interpolate(frame, [at, at + 0.6 * fps], [0.94, 1], { ...clamp, easing: easeOut, output: "perceptual-scale" }),
                  boxShadow: `0 20px 60px #00000055`,
                }}
              >
                <div style={{ fontFamily: font.sans, fontSize: 20, fontWeight: 700, letterSpacing: "0.14em", color: color.gold }}>{tr(lang, "STAGE", "ÉTAPE")} {i + 1}</div>
                <div style={{ fontFamily: font.display, fontSize: 40, color: color.ink, marginTop: 6, lineHeight: 1.1 }}>{s}</div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </>
  );
};

const schema = {
  big: { type: "string", default: "40 lessons.", description: "Big" },
  small: { type: "string", default: "Two to five minutes each.", description: "Small" },
  line: { type: "string", default: "Eight stages, from what trading is to your first demo trade. Each one unlocks the next.", description: "Line" },
} as const satisfies InteractivitySchema;

export const Lessons = Interactive.withSchema({ Component: LessonsInner, componentName: "Lessons", schema, wrapInSequence: true, layout: "absolute-fill" });
