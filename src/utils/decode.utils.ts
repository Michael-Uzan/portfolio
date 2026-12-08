import { DECODE } from '@/config/textEffects.config';
import { RAIN_GLYPHS } from '@/config/matrixRain.config';
import type { Random } from '@/types/random.types';
import { randomGlyph } from '@/utils/random.utils';

function isBlank(char: string): boolean {
  return char.trim() === '';
}

/** First `settled` characters are real, the rest are rain glyphs (spaces stay spaces). */
export function decodeFrame(text: string, settled: number, random: Random): string {
  const chars = Array.from(text).map((char, index) => {
    if (index < settled || isBlank(char)) {
      return char;
    }

    return randomGlyph(RAIN_GLYPHS, random);
  });

  return chars.join('');
}

/** Title letters with the ones near `center` swapped for rain glyphs; null leaves the title alone. */
export function scrambleAround(text: string, center: number | null, random: Random): string[] {
  return Array.from(text).map((char, index) => {
    const near = center !== null && Math.abs(index - center) <= DECODE.tunnelRadius;
    if (!near || isBlank(char)) {
      return char;
    }

    return randomGlyph(RAIN_GLYPHS, random);
  });
}

export function typedSlice(text: string, count: number): string {
  return Array.from(text).slice(0, count).join('');
}
