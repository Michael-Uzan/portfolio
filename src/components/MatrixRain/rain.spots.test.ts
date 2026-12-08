import { describe, expect, it, vi } from 'vitest';
import { createSeededRandom } from '@/utils/random.utils';
import type { RainColumn } from './MatrixRain.types';
import { createRain, stepRain } from './rain';
import { drawFrame } from './rain.utils';

const SEEDS = Array.from({ length: 25 }, (_, i) => i + 1);

function longColumn(overrides: Partial<RainColumn> = {}): RainColumn {
  return {
    x: 0,
    depth: 'mid',
    fontSize: 10,
    alpha: 1,
    y: 5,
    speed: 1,
    bound: 100,
    top: 0,
    band: -1,
    long: true,
    period: 100,
    seed: 3,
    wraps: 0,
    laneFrom: 200,
    laneWidth: 1000,
    trail: 5,
    glyphs: [],
    ...overrides,
  };
}

/** x of every glyph drawn at screen y, for a 2000×1000 viewport at scroll 0. */
function xsAt(columns: RainColumn[]): Map<number, number[]> {
  const fillText = vi.fn<(text: string, x: number, y: number) => void>();
  const ctx = {
    clearRect: vi.fn(),
    fillText,
    font: '',
    fillStyle: '',
    shadowColor: '',
    shadowBlur: 0,
    globalAlpha: 1,
  };
  drawFrame(
    ctx as unknown as CanvasRenderingContext2D,
    { columns },
    { width: 2000, height: 1000 },
    0,
  );
  const byY = new Map<number, number[]>();
  for (const [, x, y] of fillText.mock.calls) {
    byY.set(y, [...(byY.get(y) ?? []), x]);
  }

  return byY;
}

describe('createRain lanes', () => {
  it.each(SEEDS)('gives long columns side-by-side lanes that cover the width (seed %d)', (seed) => {
    const width = 1440;
    const long = createRain({ width, home: 800, random: createSeededRandom(seed) })
      .columns.filter((column) => column.long)
      .sort((a, b) => a.laneFrom - b.laneFrom);
    long.forEach((column, index) => {
      expect(column.laneWidth).toBeCloseTo(width / long.length);
      expect(column.laneFrom).toBeCloseTo((index * width) / long.length);
      expect(column.wraps).toBe(0);
    });
  });
});

describe('stepRain wraps', () => {
  it('counts each wrap of a long column', () => {
    const next = stepRain({ columns: [longColumn({ y: 9.5 })] }, { resetChance: 0 });
    expect(next.columns[0]).toMatchObject({ y: 0.5, wraps: 1 });
  });
});

describe('drawFrame streak spots', () => {
  it('puts every streak of a long column somewhere inside its lane', () => {
    for (const xs of xsAt([longColumn()]).values()) {
      for (const x of xs) {
        expect(x).toBeGreaterThanOrEqual(200);
        expect(x).toBeLessThanOrEqual(200 + 1000 - 10);
      }
    }
  });

  it('lands different streaks of one column at different spots', () => {
    // Period 100 on a 1000px viewport → ~10 streaks; heads sit at y 50, 150, 250, …
    const heads = [...xsAt([longColumn()]).entries()]
      .filter(([y]) => y % 100 === 50)
      .map(([, xs]) => xs[0]);
    expect(new Set(heads).size).toBeGreaterThan(5);
  });

  it('keeps a streak at the same spot while it falls, even across a wrap', () => {
    // Before: streak 0's head is on row 9 (y 90). One step wraps the column; that head is now on row 10.
    const before = longColumn({ y: 9.5 });
    const after = stepRain({ columns: [before] }, { resetChance: 0 }).columns;
    expect(xsAt(after).get(100)).toEqual(xsAt([before]).get(90));
  });

  it('leaves short columns at their own x', () => {
    const short = longColumn({
      long: false,
      period: 0,
      x: 42,
      y: 3,
      bound: 900,
      trail: 3,
      glyphs: ['a', 'b', 'c'],
    });
    for (const xs of xsAt([short]).values()) {
      expect(xs).toEqual([42]);
    }
  });
});
