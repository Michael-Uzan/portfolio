import { describe, expect, it } from 'vitest';
import { MATRIX_RAIN } from '@/config/matrixRain.config';
import type { RainDepth } from './MatrixRain.types';
import { buildCluster, createRain, layoutColumns } from './rain';

const { depths, cluster } = MATRIX_RAIN;

/** Deterministic random source that cycles through the given values. */
function sequence(...values: number[]): () => number {
  let i = 0;

  return () => {
    const value = values[i % values.length] ?? 0;
    i += 1;

    return value;
  };
}

/** Small seeded PRNG (mulberry32) for property checks over many layouts. */
function seeded(seed: number): () => number {
  let state = seed;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;

    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

const SEEDS = Array.from({ length: 25 }, (_, i) => i + 1);
function count(list: RainDepth[], depth: RainDepth): number {
  return list.filter((item) => item === depth).length;
}

describe('buildCluster', () => {
  it.each(SEEDS)('keeps each depth count within its range (seed %d)', (seed) => {
    const group = buildCluster(seeded(seed));
    expect(count(group, 'far')).toBeGreaterThanOrEqual(cluster.far[0]);
    expect(count(group, 'far')).toBeLessThanOrEqual(cluster.far[1]);
    expect(count(group, 'mid')).toBeGreaterThanOrEqual(cluster.mid[0]);
    expect(count(group, 'mid')).toBeLessThanOrEqual(cluster.mid[1]);
    expect(count(group, 'near')).toBeLessThanOrEqual(cluster.near[1]);
  });

  it('uses the low end of every range when random is 0', () => {
    const group = buildCluster(sequence(0));
    expect([count(group, 'far'), count(group, 'mid'), count(group, 'near')]).toEqual([
      cluster.far[0],
      cluster.mid[0],
      cluster.near[0],
    ]);
  });

  it('uses the high end of every range when random is just below 1', () => {
    const group = buildCluster(sequence(0.999));
    expect([count(group, 'far'), count(group, 'mid'), count(group, 'near')]).toEqual([
      cluster.far[1],
      cluster.mid[1],
      cluster.near[1],
    ]);
  });
});

describe('layoutColumns', () => {
  it.each(SEEDS)(
    'places columns left to right without overlap, inside the width (seed %d)',
    (seed) => {
      const columns = layoutColumns(1280, seeded(seed));
      columns.forEach((column, i) => {
        expect(column.x).toBeLessThan(1280);
        const previous = columns[i - 1];
        if (previous) {
          expect(column.x).toBeGreaterThanOrEqual(previous.x + depths[previous.depth].fontSize);
        }
      });
    },
  );

  it.each(SEEDS)('leaves gaps between clusters and mixes all three sizes (seed %d)', (seed) => {
    const columns = layoutColumns(1280, seeded(seed));
    const gaps = columns.filter((column, i) => {
      const previous = columns[i - 1];

      return (
        previous !== undefined && column.x - (previous.x + depths[previous.depth].fontSize) > 0
      );
    });
    // The gap range can include 0, so not every cluster is followed by a gap, but some are.
    expect(gaps.length).toBeGreaterThan(0);
    expect(new Set(columns.map((column) => column.depth))).toEqual(new Set(['far', 'mid', 'near']));
  });
});

describe('createRain', () => {
  it.each(SEEDS)(
    'gives every column the size of its depth and speed/alpha inside its ranges (seed %d)',
    (seed) => {
      const { columns } = createRain({ width: 800, home: 600, random: seeded(seed) });
      for (const column of columns) {
        const preset = depths[column.depth];
        expect(column.fontSize).toBe(preset.fontSize);
        const boost = column.long ? MATRIX_RAIN.longSpeed : 1;
        expect(column.speed).toBeGreaterThanOrEqual(preset.speed[0] * boost);
        expect(column.speed).toBeLessThanOrEqual(preset.speed[1] * boost);
        expect(column.alpha).toBeGreaterThanOrEqual(
          preset.alpha[0] * (column.long ? MATRIX_RAIN.longAlpha : 1),
        );
        expect(column.alpha).toBeLessThanOrEqual(preset.alpha[1]);
      }
    },
  );

  it('varies opacity between columns of the same depth', () => {
    const { columns } = createRain({ width: 1280, home: 600, random: seeded(7) });
    const midAlphas = new Set(
      columns.filter((column) => column.depth === 'mid').map((column) => column.alpha),
    );
    expect(midAlphas.size).toBeGreaterThan(3);
  });

  it('orders columns far → mid → near so nearer digits paint on top', () => {
    const { columns } = createRain({ width: 1280, home: 600, random: seeded(3) });
    const order: Record<RainDepth, number> = { far: 0, mid: 1, near: 2 };
    const ranks = columns.map((column) => order[column.depth]);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  });
});

describe('MATRIX_RAIN.glyphs', () => {
  const glyphs = Array.from(MATRIX_RAIN.glyphs);

  it('has no duplicates', () => {
    expect(new Set(glyphs).size).toBe(glyphs.length);
  });

  it('mixes digits, half-width Katakana and symbols', () => {
    expect(glyphs).toEqual(expect.arrayContaining(['0', '9', 'ｱ', 'ﾝ', '\\', '#']));
    expect(glyphs).toHaveLength(70);
  });
});
