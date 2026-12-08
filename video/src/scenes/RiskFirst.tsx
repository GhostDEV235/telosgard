import type React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame, useVideoConfig, type InteractivitySchema } from "remotion";
import { num, tr, type Lang } from "../i18n";
import { Backdrop, useFadeOut, useRise } from "../parts";
import { clamp, color, easeOut, font } from "../theme";

// An illustrative gold chart near 4,100 (the course's example level): a pullback into a zone, then a bounce.
const CLOSES = [4128, 4122, 4125, 4117, 4110, 4113, 4104, 4098, 4101, 4093, 4089, 4092, 4086, 4088, 4095, 4101, 4097, 4104, 4110, 4107, 4115, 4121];
const CANDLES = CLOSES.map((c, i) => {
  const o = i === 0 ? 4132 : CLOSES[i - 1];
  const wig = 3 + ((i * 7) % 5);
  return { o, c, h: Math.max(o, c) + wig, l: Math.min(o, c) - (wig + 1) };
});
const ENTRY = 4092;
const STOP = 4084;
const TARGET = 4108;

const W = 900;
const H = 600;
const LO = 4074;
const HI = 4136;
const y = (p: number) => H - ((p - LO) / (HI - LO)) * H;
const STEP = W / (CANDLES.length + 6);

type Props = { readonly headline: string; readonly accent: string; readonly lang?: Lang };

const RiskFirstInner: React.FC<Props> = ({ headline, accent, lang }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const entryAt = 12; // candle index where the trade is planned
  const drawn = interpolate(frame, [0.3 * fps, 2.4 * fps], [0, entryAt + 1], clamp);
  const after = interpolate(frame, [5.4 * fps, 7.2 * fps], [entryAt + 1, CANDLES.length], clamp);
  const visible = Math.max(drawn, after);
  const stopIn = interpolate(frame, [2.6 * fps, 3.3 * fps], [0, 1], { ...clamp, easing: easeOut });
  const targetIn = interpolate(frame, [4.0 * fps, 4.7 * fps], [0, 1], { ...clamp, easing: easeOut });
  const out = useFadeOut(durationInFrames - 14);
  const x0 = (entryAt + 0.5) * STEP;
  return (
    <>
      <Backdrop x={60} />
      <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", paddingLeft: 140, paddingRight: 120, gap: 70, opacity: out }}>
        <div style={{ flex: "0 0 600px" }}>
          <div style={{ fontFamily: font.display, fontSize: 124, fontWeight: 300, lineHeight: 1, letterSpacing: "-0.035em", color: color.ink, ...useRise(4) }}>{headline}</div>
          <div style={{ fontFamily: font.display, fontStyle: "italic", fontSize: 58, lineHeight: 1.15, color: color.gold, marginTop: 26, ...useRise(Math.round(3.4 * fps)) }}>{accent}</div>
        </div>
        <div style={{ flex: 1, ...useRise(0, 30) }}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: "visible" }}>
            {[4080, 4100, 4120].map((p) => (
              <g key={p}>
                <line x1={0} x2={W} y1={y(p)} y2={y(p)} stroke={color.line} strokeOpacity={0.25} strokeWidth={1.5} />
                <text x={W + 14} y={y(p) + 8} fill={color.muted} fontFamily={font.sans} fontSize={22}>
                  {num(lang, p)}
                </text>
              </g>
            ))}
            {CANDLES.map((k, i) => {
              const show = interpolate(visible, [i, i + 1], [0, 1], clamp);
              if (show <= 0) return null;
              const up = k.c >= k.o;
              const fill = up ? color.up : color.down;
              const cx = (i + 0.5) * STEP;
              const top = y(Math.max(k.o, k.c));
              const bot = y(Math.min(k.o, k.c));
              return (
                <g key={i} opacity={show}>
                  <line x1={cx} x2={cx} y1={y(k.h)} y2={y(k.l)} stroke={fill} strokeWidth={3} />
                  <rect x={cx - STEP * 0.32} y={top} width={STEP * 0.64} height={Math.max(4, bot - top)} rx={4} fill={fill} />
                </g>
              );
            })}
            {/* Stop first: the planned loss, 1R */}
            <g opacity={stopIn}>
              <rect x={x0} y={y(ENTRY)} width={(W - x0) * stopIn} height={y(STOP) - y(ENTRY)} fill={color.down} fillOpacity={0.16} />
              <line x1={x0} x2={x0 + (W - x0) * stopIn} y1={y(STOP)} y2={y(STOP)} stroke={color.down} strokeWidth={3} strokeDasharray="12 9" />
              <text x={x0 + 20} y={y(STOP) + 40} fill={color.down} fontFamily={font.sans} fontWeight={700} fontSize={28}>
                {tr(lang, "Stop · risk $50 (1R)", "Stop · risque 50 $ (1R)")}
              </text>
            </g>
            <g opacity={stopIn}>
              <line x1={x0} x2={W} y1={y(ENTRY)} y2={y(ENTRY)} stroke={color.text} strokeWidth={2} strokeOpacity={0.7} />
              <text x={W - 12} y={y(ENTRY) - 12} textAnchor="end" fill={color.text} fontFamily={font.sans} fontWeight={600} fontSize={24}>
                {tr(lang, "Entry", "Entrée")}
              </text>
            </g>
            {/* Then the target: 2R */}
            <g opacity={targetIn}>
              <rect x={x0} y={y(TARGET)} width={(W - x0) * targetIn} height={y(ENTRY) - y(TARGET)} fill={color.up} fillOpacity={0.12} />
              <line x1={x0} x2={x0 + (W - x0) * targetIn} y1={y(TARGET)} y2={y(TARGET)} stroke={color.up} strokeWidth={3} strokeDasharray="12 9" />
              <text x={x0 + 20} y={y(TARGET) - 18} fill={color.up} fontFamily={font.sans} fontWeight={700} fontSize={28}>
                {tr(lang, "Target · 2R", "Objectif · 2R")}
              </text>
            </g>
          </svg>
          <div style={{ fontFamily: font.sans, fontSize: 22, color: color.muted, marginTop: 26 }}>{tr(lang, "Illustrative chart. Not a trade recommendation.", "Graphique illustratif. Pas une recommandation de trade.")}</div>
        </div>
      </AbsoluteFill>
    </>
  );
};

const schema = {
  headline: { type: "string", default: "The stop comes first.", description: "Headline" },
  accent: { type: "string", default: "1% per trade is the ceiling.", description: "Accent" },
} as const satisfies InteractivitySchema;

export const RiskFirst = Interactive.withSchema({ Component: RiskFirstInner, componentName: "RiskFirst", schema, wrapInSequence: true, layout: "absolute-fill" });
