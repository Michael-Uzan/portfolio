import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useMemo, useRef } from 'react';
import { PILL_BURST } from '@/config/choosePill.config';
import { cn } from '@/lib/utils';
import { createSeededRandom } from '@/utils/random.utils';
import { PILL_TONE } from './choosePill.styles';
import type { Pill } from './choosePill.types';
import { createBurstTimeline, planBurst } from './pillBurst.utils';

gsap.registerPlugin(useGSAP);

interface PillBurstProps {
  pill: Pill;
  /** Each burst gets its own seed, so every click scatters differently. */
  seed: number;
}

/**
 * Plays once on mount (remount it to replay): a flash with electric arcs on the pill, then the pill
 * bursts into its own glyphs, which fall away like rain.
 */
export const PillBurst = ({ pill, seed }: PillBurstProps) => {
  const rootRef = useRef<HTMLSpanElement>(null);
  const tone = PILL_TONE[pill];
  const { particles, arcs } = useMemo(
    () => planBurst(PILL_BURST, createSeededRandom(seed)),
    [seed],
  );

  useGSAP(
    () => {
      if (rootRef.current) {
        createBurstTimeline(rootRef.current, particles, PILL_BURST);
      }
    },
    { scope: rootRef },
  );

  return (
    <span ref={rootRef} aria-hidden="true" className="pointer-events-none absolute inset-0">
      <span
        data-burst-flash
        className={cn(
          'absolute top-1/2 left-1/2 aspect-square w-[160%] -translate-1/2 rounded-full opacity-0 mix-blend-screen',
          tone.flash,
        )}
      />
      <svg className={cn('absolute top-1/2 left-1/2 size-px overflow-visible', tone.glow)}>
        {arcs.map((points, index) => (
          <polyline
            key={index}
            data-burst-arc
            points={points}
            fill="none"
            stroke={tone.glyph}
            strokeWidth={PILL_BURST.arcWidthPx}
            strokeLinejoin="round"
            opacity={0}
          />
        ))}
      </svg>
      {particles.map((particle, index) => (
        <span
          key={index}
          data-burst-glyph
          className={cn(
            'absolute top-1/2 left-1/2 -translate-1/2 font-terminal text-sm leading-none opacity-0 md:text-lg',
            tone.burstGlyph,
          )}
        >
          {particle.glyph}
        </span>
      ))}
    </span>
  );
};
