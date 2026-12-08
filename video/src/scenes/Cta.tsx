import type React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame, useVideoConfig, type InteractivitySchema } from "remotion";
import { Backdrop, center, Mark, useRise } from "../parts";
import { clamp, color, easeOut, font } from "../theme";

type Props = { readonly headline: string; readonly url: string; readonly notice: string };

const CtaInner: React.FC<Props> = ({ headline, url, notice }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pill = Math.round(1.4 * fps);
  return (
    <>
      <Backdrop y={42} />
      <AbsoluteFill style={{ ...center }}>
        <div style={{ ...useRise(0, 20), filter: `drop-shadow(0 0 40px ${color.gold}55)` }}>
          <Mark size={130} />
        </div>
        <div style={{ fontFamily: font.display, fontSize: 150, fontWeight: 300, lineHeight: 1, letterSpacing: "-0.04em", color: color.ink, marginTop: 44, ...useRise(Math.round(0.4 * fps)) }}>{headline}</div>
        <div
          style={{
            marginTop: 56,
            fontFamily: font.sans,
            fontSize: 54,
            fontWeight: 700,
            letterSpacing: "-0.01em",
            color: color.night,
            background: `linear-gradient(180deg, ${color.goldLight}, ${color.gold})`,
            padding: "24px 64px",
            borderRadius: 999,
            opacity: interpolate(frame, [pill, pill + 14], [0, 1], clamp),
            scale: interpolate(frame, [pill, pill + 0.7 * fps], [0.85, 1], { ...clamp, easing: easeOut, output: "perceptual-scale" }),
            boxShadow: `0 20px 80px ${color.gold}44`,
          }}
        >
          {url}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 90 }}>
        <div style={{ fontFamily: font.sans, fontSize: 28, color: color.muted, textAlign: "center", ...useRise(Math.round(2 * fps), 10) }}>{notice}</div>
      </AbsoluteFill>
    </>
  );
};

const schema = {
  headline: { type: "string", default: "Request your invite.", description: "Headline" },
  url: { type: "string", default: "telosgard.com", description: "URL" },
  notice: { type: "string", default: "Education, not financial advice. Trading CFDs carries a high risk of losing money.", description: "Risk notice" },
} as const satisfies InteractivitySchema;

export const Cta = Interactive.withSchema({ Component: CtaInner, componentName: "Cta", schema, wrapInSequence: true, layout: "absolute-fill" });
