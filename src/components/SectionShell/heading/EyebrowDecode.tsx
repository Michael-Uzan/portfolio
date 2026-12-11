import { Rabbit } from 'lucide-react';
import { useRef } from 'react';
import { EYEBROW_DECODE_GLYPHS } from '@/config/rabbit.config';
import { EYEBROW_RABBIT } from '@/consts/rabbit.consts';
import { EYEBROW_RABBIT_STYLE } from './eyebrow.styles';
import './eyebrowDecode.css';
import { useEyebrowState } from './useEyebrowState';

/** Glyphs flicker at the end of the eyebrow, then lock into the rabbit with a green flash. */
export const EyebrowDecode = () => {
  const ref = useRef<HTMLSpanElement>(null);
  const state = useEyebrowState(ref, EYEBROW_RABBIT.decode);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-eyebrow-rabbit
      data-state={state}
      className="eyebrow-decode select-none"
      style={EYEBROW_RABBIT_STYLE}
    >
      {EYEBROW_DECODE_GLYPHS.map(({ glyph, delayMs }) => (
        <span
          key={delayMs}
          className="eyebrow-decode-glyph"
          style={{ animationDelay: `${delayMs}ms` }}
        >
          {glyph}
        </span>
      ))}
      <Rabbit className="eyebrow-decode-rabbit size-full" />
    </span>
  );
};
