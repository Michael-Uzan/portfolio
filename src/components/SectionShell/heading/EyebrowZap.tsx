import { Bug, Rabbit } from 'lucide-react';
import { useRef, type CSSProperties } from 'react';
import { EYEBROW_ZAP_BITS } from '@/config/rabbit.config';
import { EYEBROW_RABBIT } from '@/consts/rabbit.consts';
import { EYEBROW_RABBIT_STYLE } from './eyebrow.styles';
import './eyebrowZap.css';
import { useEyebrowState } from './useEyebrowState';

/** A bug crawls up to the rabbit at the end of the eyebrow, which shoots it into bits. */
export const EyebrowZap = () => {
  const ref = useRef<HTMLSpanElement>(null);
  const state = useEyebrowState(ref, EYEBROW_RABBIT.zap);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-eyebrow-rabbit
      data-state={state}
      className="eyebrow-zap"
      style={EYEBROW_RABBIT_STYLE}
    >
      <Rabbit className="eyebrow-zap-rabbit size-full" />
      <span className="eyebrow-zap-beam" />
      <Bug className="eyebrow-zap-bug" />
      {EYEBROW_ZAP_BITS.map(({ xPx, yPx }) => (
        <span
          key={`${xPx},${yPx}`}
          className="eyebrow-zap-bit"
          style={{ '--bit-x': `${xPx}px`, '--bit-y': `${yPx}px` } as CSSProperties}
        />
      ))}
    </span>
  );
};
