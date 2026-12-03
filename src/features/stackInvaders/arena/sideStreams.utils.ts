import { RAIN_GLYPHS } from '@/config/matrixRain.config';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import type { Random } from '@/types/random.types';
import { between, randomGlyph, randomGlyphs } from '@/utils/random.utils';
import type { Stream } from './arena.types';

/** The first column (outer edge) is full brightness; the rest fade inwards at random. */
export function buildStreams(count: number, random: Random): Stream[] {
  const { length, durationS, delayS, opacity } = STACK_INVADERS.streams;

  return Array.from({ length: count }, (_, index) => ({
    text: randomGlyphs(length, RAIN_GLYPHS, random).join(''),
    head: randomGlyph(RAIN_GLYPHS, random),
    durationS: between(durationS, random),
    delayS: between(delayS, random),
    opacity: index === 0 ? 1 : between(opacity, random),
  }));
}
