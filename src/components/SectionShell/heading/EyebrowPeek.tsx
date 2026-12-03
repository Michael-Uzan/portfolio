import { Rabbit } from 'lucide-react';
import { useRef } from 'react';
import { EYEBROW_RABBIT } from '@/consts/rabbit.consts';
import { EYEBROW_RABBIT_STYLE } from './eyebrow.styles';
import { useEyebrowState } from './useEyebrowState';

/** Pops up at the end of the eyebrow, ducks, and leaves its ears showing. */
export const EyebrowPeek = () => {
  const ref = useRef<HTMLSpanElement>(null);
  const state = useEyebrowState(ref, EYEBROW_RABBIT.peek);

  return (
    <span ref={ref} aria-hidden="true" className="eyebrow-peek-slot" style={EYEBROW_RABBIT_STYLE}>
      <span data-eyebrow-rabbit data-state={state} className="eyebrow-peek block size-full">
        <Rabbit className="size-full" />
      </span>
    </span>
  );
};
