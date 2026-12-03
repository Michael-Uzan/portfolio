import { Rabbit } from 'lucide-react';
import { useRef } from 'react';
import { EYEBROW_RABBIT } from '@/consts/rabbit.consts';
import { EYEBROW_RABBIT_STYLE } from './eyebrow.styles';
import { useEyebrowState } from './useEyebrowState';
import { useHopEnd } from './useHopEnd';

/** Hops along the eyebrow text, left to right, and sits after the last letter. */
export const EyebrowHop = () => {
  const ref = useRef<HTMLSpanElement>(null);
  const state = useEyebrowState(ref, EYEBROW_RABBIT.hop);
  useHopEnd(ref);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-eyebrow-rabbit
      data-state={state}
      className="eyebrow-hop"
      style={EYEBROW_RABBIT_STYLE}
    >
      <Rabbit className="size-full" />
    </span>
  );
};
