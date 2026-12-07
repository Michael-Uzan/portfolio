import { Rabbit } from 'lucide-react';
import { useRef } from 'react';
import { EYEBROW_TRAIL_BITS } from '@/config/rabbit.config';
import { EYEBROW_RABBIT } from '@/consts/rabbit.consts';
import { EYEBROW_RABBIT_STYLE, EYEBROW_TRAIL_STYLE } from './eyebrow.styles';
import { useEyebrowState } from './useEyebrowState';
import { useHopEnd } from './useHopEnd';

/** Runs above the eyebrow leaving fading bits behind, then drops to sit after the last letter. */
export const EyebrowTrail = () => {
  const ref = useRef<HTMLSpanElement>(null);
  const state = useEyebrowState(ref, EYEBROW_RABBIT.trail);
  useHopEnd(ref);

  return (
    <>
      <span
        aria-hidden="true"
        data-state={state}
        className="pointer-events-none absolute inset-x-0 h-0 tracking-normal"
        style={EYEBROW_TRAIL_STYLE}
      >
        {EYEBROW_TRAIL_BITS.map((bit) => (
          <span
            key={bit.leftPct}
            className="eyebrow-trail-bit"
            style={{ left: `${bit.leftPct}%`, animationDelay: `${bit.delayMs}ms` }}
          >
            {bit.digit}
          </span>
        ))}
      </span>
      <span
        ref={ref}
        aria-hidden="true"
        data-eyebrow-rabbit
        data-state={state}
        className="eyebrow-trail"
        style={EYEBROW_RABBIT_STYLE}
      >
        <Rabbit className="size-full" />
      </span>
    </>
  );
};
