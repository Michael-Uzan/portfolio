import { describe, expect, it } from 'vitest';
import { RAIN_GLYPHS } from '@/config/matrixRain.config';
import { DECODE } from '@/config/textEffects.config';
import { createSeededRandom } from '@/utils/random.utils';
import { decodeFrame, scrambleAround, typedSlice } from '@/utils/decode.utils';

describe('decodeFrame', () => {
  it('keeps settled characters and scrambles the rest into rain glyphs', () => {
    const frame = Array.from(decodeFrame('INTEL', 2, createSeededRandom(1)));

    expect(frame.slice(0, 2).join('')).toBe('IN');
    frame.slice(2).forEach((char) => {
      expect(RAIN_GLYPHS).toContain(char);
    });
  });

  it('keeps spaces so words keep their shape', () => {
    expect(decodeFrame('A B', 0, createSeededRandom(1))[1]).toBe(' ');
  });

  it('is the real text once everything settled', () => {
    expect(decodeFrame('Intel', 5, createSeededRandom(1))).toBe('Intel');
  });
});

describe('scrambleAround', () => {
  it('leaves the text alone with no centre', () => {
    expect(scrambleAround('DECODE', null, createSeededRandom(1)).join('')).toBe('DECODE');
  });

  it('scrambles only letters within the tunnel radius', () => {
    const chars = scrambleAround('ABCDEFGHIJ', 5, createSeededRandom(1));

    chars.forEach((char, index) => {
      const near = Math.abs(index - 5) <= DECODE.tunnelRadius;
      if (near) {
        expect(RAIN_GLYPHS).toContain(char);
      } else {
        expect(char).toBe('ABCDEFGHIJ'[index]);
      }
    });
  });
});

describe('typedSlice', () => {
  it('cuts by characters, not UTF-16 units', () => {
    expect(typedSlice('wake up…', 8)).toBe('wake up…');
    expect(typedSlice('wake up…', 4)).toBe('wake');
  });
});
