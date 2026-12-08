import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { Aurel } from "./scenes/Aurel";
import { Cta } from "./scenes/Cta";
import { Gate } from "./scenes/Gate";
import { Intro } from "./scenes/Intro";
import { Languages } from "./scenes/Languages";
import { Lessons } from "./scenes/Lessons";
import { Open } from "./scenes/Open";
import { Price } from "./scenes/Price";
import { Principles } from "./scenes/Principles";
import { Problem } from "./scenes/Problem";
import { Quiz } from "./scenes/Quiz";
import { RiskFirst } from "./scenes/RiskFirst";
import { color } from "./theme";

/** Telosgard's keynote-style film: 12 scenes with soft crossfades (each 15 frames). */
export const Promo = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: color.night }}>
      <TransitionSeries>
        <TransitionSeries.Sequence name="Open" durationInFrames={150} premountFor={fps}>
          <Open word="Gold." line="Everyone wants to trade it." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Problem" durationInFrames={270} premountFor={fps}>
          <Problem line="of retail CFD accounts lose money." source="Source: ESMA, analysis of retail CFD accounts in the EU" turn="Guessing is expensive." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Intro" durationInFrames={180} premountFor={fps}>
          <Intro brand="Telosgard" line="Learn to trade gold." accent="A few calm minutes at a time." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Lessons" durationInFrames={270} premountFor={fps}>
          <Lessons big="40 lessons." small="Two to five minutes each." line="Eight stages, from what trading is to your first demo trade. Each one unlocks the next." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Quiz" durationInFrames={300} premountFor={fps}>
          <Quiz headline="Real maths." accent="Not theory." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Aurel" durationInFrames={330} premountFor={fps}>
          <Aurel headline="Explain it back." accent="Professor Aurel, your AI tutor, grades understanding, not memory." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Risk first" durationInFrames={270} premountFor={fps}>
          <RiskFirst headline="The stop comes first." accent="1% per trade is the ceiling." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Gate" durationInFrames={270} premountFor={fps}>
          <Gate headline="No real money until your record says you’re ready." badge="Live Readiness" />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Principles" durationInFrames={180} premountFor={fps}>
          <Principles first="No signals." second="No hype." third="No broker deals." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Languages" durationInFrames={150} premountFor={fps}>
          <Languages english="In English." french="Et en français." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Price" durationInFrames={210} premountFor={fps}>
          <Price price="$0" includes="Every lesson. Every drill. Professor Aurel." terms="Free, for now. By invitation only." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Call to action" durationInFrames={210} premountFor={fps}>
          <Cta headline="Request your invite." url="telosgard.com" notice="Education, not financial advice. Trading CFDs carries a high risk of losing money." />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
