import type React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame, useVideoConfig, type InteractivitySchema } from "remotion";
import { tr, type Lang } from "../i18n";
import { Backdrop, center, Eyebrow, useFadeOut, useRise } from "../parts";
import { clamp, color, easeInOut, easeOut, font, goldText } from "../theme";

// The Live Readiness gate (landing/en.toml [curriculum]): 50 demo trades, 8+ weeks, 90%+ following the plan.
const RINGS = {
  en: [
    { value: 50, suffix: "", label: "demo trades" },
    { value: 8, suffix: "", label: "weeks, at least" },
    { value: 90, suffix: "%", label: "following your plan" },
  ],
  fr: [
    { value: 50, suffix: "", label: "trades démo" },
    { value: 8, suffix: "", label: "semaines, au moins" },
    { value: 90, suffix: "\u202f%", label: "conformes à ton plan" },
  ],
};

type Props = { readonly headline: string; readonly badge: string; readonly lang?: Lang };

const GateInner: React.FC<Props> = ({ headline, badge, lang }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const fill = interpolate(frame, [1.4 * fps, 4.6 * fps], [0, 1], { ...clamp, easing: easeInOut });
  const unlock = interpolate(frame, [5.2 * fps, 5.9 * fps], [0, 1], { ...clamp, easing: easeOut });
  const out = useFadeOut(durationInFrames - 14);
  const R = 120;
  const C = 2 * Math.PI * R;
  return (
    <>
      <Backdrop y={55} />
      <AbsoluteFill style={{ ...center, opacity: out, gap: 0 }}>
        <Eyebrow style={{ marginBottom: 24, ...useRise(0, 16) }}>{tr(lang, "The gate", "Le seuil")}</Eyebrow>
        <div style={{ fontFamily: font.display, fontSize: 112, fontWeight: 300, lineHeight: 1.02, letterSpacing: "-0.035em", color: color.ink, maxWidth: 1500, ...useRise(6) }}>{headline}</div>
        <div style={{ display: "flex", gap: 110, marginTop: 70 }}>
          {RINGS[lang ?? "en"].map((r, i) => (
            <div key={r.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", ...useRise(Math.round(0.8 * fps + i * 6), 30) }}>
              <div style={{ position: "relative", width: 2 * R + 30, height: 2 * R + 30 }}>
                <svg width={2 * R + 30} height={2 * R + 30} style={{ rotate: "-90deg" }}>
                  <circle cx={R + 15} cy={R + 15} r={R} fill="none" stroke={color.surface} strokeWidth={14} />
                  <circle cx={R + 15} cy={R + 15} r={R} fill="none" stroke={color.gold} strokeWidth={14} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - fill)} />
                </svg>
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: font.display,
                    fontSize: 88,
                    fontWeight: 300,
                    color: color.ink,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {Math.round(r.value * fill)}
                  {r.suffix}
                </div>
              </div>
              <div style={{ fontFamily: font.sans, fontSize: 32, fontWeight: 500, color: color.text, marginTop: 20 }}>{r.label}</div>
            </div>
          ))}
        </div>
        <div
          style={{
            marginTop: 64,
            display: "flex",
            alignItems: "center",
            gap: 20,
            padding: "18px 40px",
            borderRadius: 999,
            border: `2px solid ${color.gold}`,
            background: `${color.gold}${unlock > 0.5 ? "22" : "00"}`,
            opacity: interpolate(frame, [4.6 * fps, 5.1 * fps], [0, 1], clamp),
            scale: interpolate(frame, [5.2 * fps, 5.5 * fps, 5.9 * fps], [1, 1.07, 1], clamp),
            boxShadow: `0 0 ${80 * unlock}px ${color.gold}55`,
          }}
        >
          <svg width={40} height={44} viewBox="0 0 40 44">
            <rect x={4} y={19} width={32} height={23} rx={6} fill={color.gold} />
            <path d={`M11 19 V12 a9 9 0 0 1 18 0 V${interpolate(unlock, [0, 1], [19, 8])}`} fill="none" stroke={color.gold} strokeWidth={4.5} strokeLinecap="round" style={{ translate: `${unlock * 10}px ${-unlock * 4}px` }} />
          </svg>
          <span style={{ fontFamily: font.display, fontSize: 52, ...goldText }}>{badge}</span>
        </div>
      </AbsoluteFill>
    </>
  );
};

const schema = {
  headline: { type: "string", default: "No real money until your record says you’re ready.", description: "Headline" },
  badge: { type: "string", default: "Live Readiness", description: "Badge" },
} as const satisfies InteractivitySchema;

export const Gate = Interactive.withSchema({ Component: GateInner, componentName: "Gate", schema, wrapInSequence: true, layout: "absolute-fill" });
