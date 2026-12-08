import type React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame, useVideoConfig, type InteractivitySchema } from "remotion";
import { tr, type Lang } from "../i18n";
import { Backdrop, Eyebrow, Mark, useFadeOut, useRise } from "../parts";
import { clamp, color, easeOut, font } from "../theme";

const ANSWERS = {
  en: "The stop decides how much I can lose. I size the trade from it, so my risk is fixed before I even think about profit.",
  fr: "Le stop décide combien je peux perdre. Je calcule la taille à partir de lui, donc mon risque est fixé avant même de penser au gain.",
};

type Props = { readonly headline: string; readonly accent: string; readonly lang?: Lang };

const AurelInner: React.FC<Props> = ({ headline, accent, lang }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const ANSWER = ANSWERS[lang ?? "en"];
  const typeFrom = 1.6 * fps;
  const typeTo = 5.2 * fps;
  const shown = Math.round(interpolate(frame, [typeFrom, typeTo], [0, ANSWER.length], clamp));
  const caret = frame < typeTo + 10 && Math.floor(frame / 12) % 2 === 0;
  const grade = Math.round(6 * fps);
  const gradeIn = interpolate(frame, [grade, grade + 0.5 * fps], [0, 1], { ...clamp, easing: easeOut });
  const noteIn = useRise(Math.round(grade + 0.5 * fps), 20);
  const card = useRise(Math.round(0.5 * fps), 80, 30);
  const out = useFadeOut(durationInFrames - 14);
  return (
    <>
      <Backdrop glow={color.mint} x={35} y={45} />
      <AbsoluteFill
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingLeft: 140,
          paddingRight: 140,
          gap: 80,
          opacity: out,
        }}
      >
        <div
          style={{
            flex: 1,
            background: `linear-gradient(165deg, ${color.surface}, ${color.bg})`,
            borderRadius: 40,
            padding: "50px 56px",
            border: `1.5px solid ${color.line}55`,
            boxShadow: "0 40px 120px #00000088",
            ...card,
          }}
        >
          <Eyebrow style={{ fontSize: 22 }}>{tr(lang, "Explain it back", "Explique-le")}</Eyebrow>
          <div style={{ fontFamily: font.display, fontSize: 46, lineHeight: 1.2, color: color.ink, marginTop: 16 }}>{tr(lang, "In your own words: why does the stop come before the target?", "Avec tes mots : pourquoi le stop vient avant l'objectif ?")}</div>
          <div
            style={{
              fontFamily: font.sans,
              fontSize: 32,
              lineHeight: 1.5,
              color: color.text,
              marginTop: 28,
              padding: "24px 28px",
              minHeight: 190,
              borderRadius: 22,
              background: color.night + "99",
              border: `1.5px solid ${color.line}44`,
            }}
          >
            {ANSWER.slice(0, shown)}
            <span style={{ opacity: caret ? 1 : 0, color: color.gold }}>|</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 30, opacity: gradeIn, translate: `0px ${(1 - gradeIn) * 20}px` }}>
            <Mark size={52} />
            <div style={{ fontFamily: font.sans, fontSize: 26, fontWeight: 600, color: color.muted }}>{tr(lang, "Professor Aurel", "Professeur Aurel")}</div>
            <div
              style={{
                marginLeft: "auto",
                fontFamily: font.sans,
                fontSize: 30,
                fontWeight: 700,
                color: color.okInk,
                background: color.okBg,
                padding: "10px 26px",
                borderRadius: 999,
                scale: interpolate(frame, [grade, grade + 6, grade + 14], [0.7, 1.08, 1], clamp),
              }}
            >
              {tr(lang, "Got it", "Acquis")} ✓
            </div>
          </div>
          <div style={{ fontFamily: font.sans, fontSize: 28, lineHeight: 1.5, color: color.text, marginTop: 18, ...noteIn }}>
            {tr(lang, "You named the key idea: the stop sets the risk, and the position size follows from it.", "Tu as nommé l'idée clé : le stop fixe le risque, et la taille de position en découle.")}
          </div>
        </div>
        <div style={{ flex: "0 0 680px" }}>
          <div style={{ fontFamily: font.display, fontSize: 100, fontWeight: 300, lineHeight: 1, letterSpacing: "-0.035em", color: color.ink, ...useRise(4) }}>{headline}</div>
          <div style={{ fontFamily: font.display, fontStyle: "italic", fontSize: 56, lineHeight: 1.2, color: color.mint, marginTop: 22, ...useRise(Math.round(0.6 * fps)) }}>{accent}</div>
        </div>
      </AbsoluteFill>
    </>
  );
};

const schema = {
  headline: { type: "string", default: "Explain it back.", description: "Headline" },
  accent: { type: "string", default: "Professor Aurel, your AI tutor, grades understanding, not memory.", description: "Accent" },
} as const satisfies InteractivitySchema;

export const Aurel = Interactive.withSchema({ Component: AurelInner, componentName: "Aurel", schema, wrapInSequence: true, layout: "absolute-fill" });
