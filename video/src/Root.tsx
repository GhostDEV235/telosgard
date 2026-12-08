import { Composition, Folder } from "remotion";
import { Promo } from "./Promo";
import { PromoFr } from "./PromoFr";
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

// 12 scenes = 2,790 frames, minus 11 crossfades of 15 = 2,625 frames (87.5 s at 30 fps).
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Promo" component={Promo} durationInFrames={2625} fps={30} width={1920} height={1080} />
      <Composition id="PromoFr" component={PromoFr} durationInFrames={2625} fps={30} width={1920} height={1080} />
      <Folder name="Scenes">
        <Composition id="Open" component={Open} durationInFrames={150} fps={30} width={1920} height={1080} defaultProps={{ word: "Gold.", line: "Everyone wants to trade it." }} />
        <Composition id="Problem" component={Problem} durationInFrames={270} fps={30} width={1920} height={1080} defaultProps={{ line: "of retail CFD accounts lose money.", source: "Source: ESMA, analysis of retail CFD accounts in the EU", turn: "Guessing is expensive." }} />
        <Composition id="Intro" component={Intro} durationInFrames={180} fps={30} width={1920} height={1080} defaultProps={{ brand: "Telosgard", line: "Learn to trade gold.", accent: "A few calm minutes at a time." }} />
        <Composition id="Lessons" component={Lessons} durationInFrames={270} fps={30} width={1920} height={1080} defaultProps={{ big: "40 lessons.", small: "Two to five minutes each.", line: "Eight stages, from what trading is to your first demo trade. Each one unlocks the next." }} />
        <Composition id="Quiz" component={Quiz} durationInFrames={300} fps={30} width={1920} height={1080} defaultProps={{ headline: "Real maths.", accent: "Not theory." }} />
        <Composition id="Aurel" component={Aurel} durationInFrames={330} fps={30} width={1920} height={1080} defaultProps={{ headline: "Explain it back.", accent: "Professor Aurel, your AI tutor, grades understanding, not memory." }} />
        <Composition id="RiskFirst" component={RiskFirst} durationInFrames={270} fps={30} width={1920} height={1080} defaultProps={{ headline: "The stop comes first.", accent: "1% per trade is the ceiling." }} />
        <Composition id="Gate" component={Gate} durationInFrames={270} fps={30} width={1920} height={1080} defaultProps={{ headline: "No real money until your record says you’re ready.", badge: "Live Readiness" }} />
        <Composition id="Principles" component={Principles} durationInFrames={180} fps={30} width={1920} height={1080} defaultProps={{ first: "No signals.", second: "No hype.", third: "No broker deals." }} />
        <Composition id="Languages" component={Languages} durationInFrames={150} fps={30} width={1920} height={1080} defaultProps={{ english: "In English.", french: "Et en français." }} />
        <Composition id="Price" component={Price} durationInFrames={210} fps={30} width={1920} height={1080} defaultProps={{ price: "$0", includes: "Every lesson. Every drill. Professor Aurel.", terms: "Free, for now. By invitation only." }} />
        <Composition id="Cta" component={Cta} durationInFrames={210} fps={30} width={1920} height={1080} defaultProps={{ headline: "Request your invite.", url: "telosgard.com", notice: "Education, not financial advice. Trading CFDs carries a high risk of losing money." }} />
      </Folder>
    </>
  );
};
