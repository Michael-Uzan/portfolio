import { useRef } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { HighlightedText } from '../text/HighlightedText';
import { useArrived } from '../useArrived';

interface AboutIntroProps {
  paragraphs: readonly string[];
  settled: boolean;
}

export const AboutIntro = ({ paragraphs, settled }: AboutIntroProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const arrived = useArrived(ref, settled);
  const reducedMotion = usePrefersReducedMotion();
  const play = arrived && !reducedMotion;

  return (
    <div
      ref={ref}
      className="flex max-w-3xl flex-col gap-4 text-center text-base leading-relaxed text-white/85 text-shadow-[0_0_8px_#000] md:text-xl md:leading-relaxed"
    >
      {paragraphs.map((paragraph) => (
        <p key={paragraph} className="whitespace-pre-line">
          <HighlightedText text={paragraph} play={play} />
        </p>
      ))}
    </div>
  );
};
