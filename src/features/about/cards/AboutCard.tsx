import { useRef } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { AboutCardContent } from '@/types/about.types';
import { HighlightedText } from '../text/HighlightedText';
import { cardDelayStyle } from '../about.styles';
import { motionState } from '../about.utils';
import { useArrived } from '../useArrived';

interface AboutCardProps {
  card: AboutCardContent;
  index: number;
  settled: boolean;
}

/** Green glass card: slides in, draws its border and takes one scanline pass. */
export const AboutCard = ({ card, index, settled }: AboutCardProps) => {
  const ref = useRef<HTMLLIElement>(null);
  const arrived = useArrived(ref, settled);
  const reducedMotion = usePrefersReducedMotion();
  const play = arrived && !reducedMotion;

  return (
    <li
      ref={ref}
      data-state={motionState(arrived, reducedMotion)}
      className="about-card relative overflow-hidden rounded-xl border border-matrix/20 bg-matrix-deep/30 p-5 backdrop-blur-sm"
      style={cardDelayStyle(index)}
    >
      <h3 className="border-b border-matrix/30 pb-2 font-terminal text-2xl tracking-widest text-matrix">
        {card.title}
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-white/80 md:text-base">
        <HighlightedText text={card.body} play={play} />
      </p>
    </li>
  );
};
