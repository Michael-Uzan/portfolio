import { Rabbit } from 'lucide-react';
import { useState, type Ref } from 'react';
import { RAIN_GLYPHS } from '@/config/matrixRain.config';
import { FALL_TRAIL } from '@/config/rabbit.config';
import { randomGlyphs } from '@/utils/random.utils';
import { FALLING_RABBIT_STYLE, TRAIL_GLYPH_STYLE } from './rabbitFall.styles';

interface FallingRabbitProps {
  rabbitRef: Ref<HTMLDivElement>;
  trailRef: Ref<HTMLDivElement>;
}

/** Hidden until the fall hook moves it; sits above the section veils (z-20). */
export const FallingRabbit = ({ rabbitRef, trailRef }: FallingRabbitProps) => {
  const [glyphs] = useState(() => randomGlyphs(FALL_TRAIL.count, RAIN_GLYPHS));

  return (
    <>
      <div ref={trailRef} data-trail className="absolute inset-0 z-30">
        {glyphs.map((glyph, index) => (
          <span key={index} className="absolute top-0 left-1/2 opacity-0" style={TRAIL_GLYPH_STYLE}>
            {glyph}
          </span>
        ))}
      </div>
      <div
        ref={rabbitRef}
        data-falling-rabbit
        className="absolute top-0 left-1/2 z-30 opacity-0 will-change-transform"
        style={FALLING_RABBIT_STYLE}
      >
        <Rabbit className="size-full" />
      </div>
    </>
  );
};
