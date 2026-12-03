import type { Random, Range } from '@/types/random.types';

/** Float in [min, max]. */
export function between([min, max]: Range, random: Random): number {
  return min + random() * (max - min);
}

/** Integer in [min, max] (inclusive). */
export function intBetween([min, max]: Range, random: Random): number {
  return Math.min(max, min + Math.floor(random() * (max - min + 1)));
}

/** Random item from a non-empty list of glyphs (pre-split so multi-byte characters stay whole). */
export function randomGlyph(glyphs: readonly string[], random: Random = Math.random): string {
  return glyphs[Math.floor(random() * glyphs.length)] ?? '';
}

/** `count` random glyphs from the set. */
export function randomGlyphs(
  count: number,
  glyphs: readonly string[],
  random: Random = Math.random,
): string[] {
  return Array.from({ length: count }, () => randomGlyph(glyphs, random));
}

/** Deterministic Random (mulberry32): the same seed always gives the same sequence. */
export function createSeededRandom(seed: number): Random {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);

    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}
