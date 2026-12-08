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

/** The French cut of the film (docs/FRENCH.md: tu, gender-neutral, French typography). Same timing as Promo. */
export const PromoFr = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: color.night }}>
      <TransitionSeries>
        <TransitionSeries.Sequence name="Open" durationInFrames={150} premountFor={fps}>
          <Open word="L’or." line="Tout le monde veut le trader." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Problem" durationInFrames={270} premountFor={fps}>
          <Problem lang="fr" line="des comptes CFD de particuliers perdent de l’argent." source="Source : ESMA, analyse des comptes CFD de particuliers dans l’UE" turn="Deviner coûte cher." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Intro" durationInFrames={180} premountFor={fps}>
          <Intro brand="Telosgard" line="Apprends à trader l’or." accent="Quelques minutes au calme à la fois." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Lessons" durationInFrames={270} premountFor={fps}>
          <Lessons lang="fr" big="40 leçons." small="De deux à cinq minutes chacune." line="Huit étapes, des bases jusqu’à ton premier trade démo. Chacune ouvre la suivante." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Quiz" durationInFrames={300} premountFor={fps}>
          <Quiz lang="fr" headline="De vrais calculs." accent="Pas de la théorie." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Aurel" durationInFrames={330} premountFor={fps}>
          <Aurel lang="fr" headline="Explique-le." accent="Le Professeur Aurel, ton tuteur IA, évalue la compréhension, pas la mémoire." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Risk first" durationInFrames={270} premountFor={fps}>
          <RiskFirst lang="fr" headline="Le stop d’abord." accent="1 % par trade, c’est le plafond." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Gate" durationInFrames={270} premountFor={fps}>
          <Gate lang="fr" headline="Pas d’argent réel avant que ton historique le justifie." badge="Prêt pour le réel" />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Principles" durationInFrames={180} premountFor={fps}>
          <Principles first="Pas de signaux." second="Pas de promesses." third="Aucun courtier partenaire." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Languages" durationInFrames={150} premountFor={fps}>
          <Languages english="En français." french="And in English." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Price" durationInFrames={210} premountFor={fps}>
          <Price lang="fr" price="0 $" includes="Toutes les leçons. Tous les exercices. Le Professeur Aurel." terms="Gratuit, pour l’instant. Sur invitation uniquement." />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="Call to action" durationInFrames={210} premountFor={fps}>
          <Cta headline="Demande ton invitation." url="telosgard.com/fr" notice="Formation, pas de conseil financier. Trader des CFD comporte un risque élevé de perdre de l’argent." />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
