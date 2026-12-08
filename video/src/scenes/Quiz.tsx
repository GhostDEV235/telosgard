import type React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame, useVideoConfig, type InteractivitySchema } from "remotion";
import { tr, type Lang } from "../i18n";
import { Backdrop, Eyebrow, useFadeOut, useRise } from "../parts";
import { clamp, color, easeOut, font } from "../theme";

// The landing page's sample question (landing/en.toml [quiz]): a real Lesson 33 question.
const OPTIONS = { en: ["0.06", "0.07", "0.12", "0.60"], fr: ["0,06", "0,07", "0,12", "0,60"] };

type Props = { readonly headline: string; readonly accent: string; readonly lang?: Lang };

const QuizInner: React.FC<Props> = ({ headline, accent, lang }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const pick = 4.2 * fps; // the learner taps 0.06
  const chosen = interpolate(frame, [pick, pick + 8], [0, 1], clamp);
  const why = useRise(Math.round(pick + 0.5 * fps), 20);
  const card = useRise(Math.round(0.6 * fps), 80, 30);
  const out = useFadeOut(durationInFrames - 14);
  return (
    <>
      <Backdrop x={65} y={45} />
      <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", paddingLeft: 140, paddingRight: 140, gap: 80, opacity: out }}>
        <div style={{ flex: "0 0 560px" }}>
          <div style={{ fontFamily: font.display, fontSize: 130, fontWeight: 300, lineHeight: 1, letterSpacing: "-0.035em", color: color.ink, ...useRise(4) }}>{headline}</div>
          <div style={{ fontFamily: font.display, fontStyle: "italic", fontSize: 92, lineHeight: 1.05, color: color.mint, marginTop: 14, ...useRise(Math.round(0.6 * fps)) }}>{accent}</div>
        </div>
        <div
          style={{
            flex: 1,
            background: `linear-gradient(165deg, ${color.surface}, ${color.bg})`,
            borderRadius: 40,
            padding: "52px 56px",
            border: `1.5px solid ${color.line}55`,
            boxShadow: "0 40px 120px #00000088",
            ...card,
          }}
        >
          <Eyebrow style={{ fontSize: 22 }}>{tr(lang, "Lesson 33 · Position sizing", "Leçon 33 · Taille de position")}</Eyebrow>
          <div style={{ fontFamily: font.display, fontSize: 52, lineHeight: 1.2, color: color.ink, marginTop: 18 }}>{tr(lang, "$5,000 account, 1% risk, an $8 stop. How many lots?", "Compte de 5 000 $, risque de 1 %, stop à 8 $. Combien de lots ?")}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginTop: 36 }}>
            {OPTIONS[lang ?? "en"].map((o, i) => {
              const right = i === 0;
              const at = Math.round(1.6 * fps + i * 5);
              return (
                <div
                  key={o}
                  style={{
                    fontFamily: font.sans,
                    fontSize: 42,
                    fontWeight: 600,
                    fontVariantNumeric: "tabular-nums",
                    padding: "22px 30px",
                    borderRadius: 22,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    color: right && chosen > 0.5 ? color.okInk : color.ink,
                    background: right ? `rgba(46, 81, 58, ${chosen})` : `${color.raised}`,
                    border: `2px solid ${right && chosen > 0.5 ? color.okInk : "transparent"}`,
                    opacity: interpolate(frame, [at, at + 12], [0, right ? 1 : interpolate(chosen, [0, 1], [1, 0.45])], clamp),
                    scale: right ? interpolate(frame, [pick - 4, pick, pick + 10], [1, 0.95, 1], { ...clamp, easing: easeOut }) : 1,
                  }}
                >
                  {o}
                  {right ? <span style={{ opacity: chosen, fontSize: 40 }}>✓</span> : null}
                </div>
              );
            })}
          </div>
          <div style={{ fontFamily: font.sans, fontSize: 30, lineHeight: 1.5, color: color.text, marginTop: 30, ...why }}>
            <b style={{ color: color.okInk }}>{tr(lang, "Right.", "Exact.")}</b>{" "}
            {tr(lang, "1% of $5,000 is $50. $50 ÷ $8 = 6.25 oz, rounded down to 6 oz: 0.06 lots, risking $48.", "1 % de 5 000 $, c'est 50 $. 50 $ ÷ 8 $ = 6,25 oz, arrondi à l'inférieur à 6 oz : 0,06 lot, pour 48 $ de risque.")}
          </div>
        </div>
      </AbsoluteFill>
    </>
  );
};

const schema = {
  headline: { type: "string", default: "Real maths.", description: "Headline" },
  accent: { type: "string", default: "Not theory.", description: "Accent" },
} as const satisfies InteractivitySchema;

export const Quiz = Interactive.withSchema({ Component: QuizInner, componentName: "Quiz", schema, wrapInSequence: true, layout: "absolute-fill" });
