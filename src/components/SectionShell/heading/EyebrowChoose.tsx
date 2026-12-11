import { Rabbit } from 'lucide-react';
import { useRef } from 'react';
import { EYEBROW_RABBIT } from '@/consts/rabbit.consts';
import { EYEBROW_RABBIT_STYLE } from './eyebrow.styles';
import './eyebrowChoose.css';
import { useEyebrowState } from './useEyebrowState';

/** Hops to the red side, then the blue side, taking each colour, and settles back gray. */
export const EyebrowChoose = () => {
  const ref = useRef<HTMLSpanElement>(null);
  const state = useEyebrowState(ref, EYEBROW_RABBIT.choose);

  return (
    <span ref={ref} aria-hidden="true" className="flex-none" style={EYEBROW_RABBIT_STYLE}>
      <span data-eyebrow-rabbit data-state={state} className="eyebrow-choose block size-full">
        <Rabbit className="size-full" />
      </span>
    </span>
  );
};
