import { describe, expect, it, vi } from 'vitest';
import { MATRIX_RAIN } from '@/config/matrixRain.config';
import { createSeededRandom } from '@/utils/random.utils';
import type { RainColumn } from './MatrixRain.types';
import { createRain, glyphAt, pickEvenly, rebound, stepRain } from './rain';
import { drawFrame } from './rain.utils';

const { longPeriod, longRatio, longTrail, trailLength } = MATRIX_RAIN;
const SEEDS = Array.from({ length: 25 }, (_, i) => i + 1);
const WIDTH = 1280;
const HOME = 800;

function column(overrides: Partial<RainColumn> = {}): RainColumn {
  return {
    x: 0,
    depth: 'mid',
    fontSize: 10,
    alpha: 1,
    y: 1,
    speed: 0.5,
    bound: 100,
    top: 0,
    band: -1,
    long: false,
    period: 0,
    seed: 1,
    wraps: 0,
    laneFrom: 0,
    laneWidth: 0,
    trail: trailLength,
    glyphs: Array<string>(trailLength).fill('0'),
    ...overrides,
  };
}

function longColumn(overrides: Partial<RainColumn> = {}): RainColumn {
  return column({ long: true, period: 500, trail: 5, glyphs: [], ...overrides });
}

function rainFor(seed: number) {
  return createRain({ width: WIDTH, home: HOME, random: createSeededRandom(seed) });
}

describe('pickEvenly', () => {
  it.each(SEEDS)('picks the rounded ratio, one per equal slice (seed %d)', (seed) => {
    const count = 90;
    const picks = [...pickEvenly(count, longRatio, 1, createSeededRandom(seed))];
    expect(picks).toHaveLength(Math.round(count * longRatio));
    picks.forEach((pick, index) => {
      expect(pick).toBeGreaterThanOrEqual(Math.floor((index * count) / picks.length));
      expect(pick).toBeLessThan(Math.floor(((index + 1) * count) / picks.length));
    });
  });

  it('picks at least `min` when the ratio would give fewer, never more than count', () => {
    expect(pickEvenly(25, 0.04, 3, createSeededRandom(1)).size).toBe(3);
    expect(pickEvenly(2, 0.04, 3, createSeededRandom(1)).size).toBe(2);
  });
});

describe('createRain long columns', () => {
  it.each(SEEDS)('gives a phone-width screen at least longMin long columns (seed %d)', (seed) => {
    const { columns } = createRain({ width: 390, home: HOME, random: createSeededRandom(seed) });
    expect(columns.filter((column) => column.long).length).toBeGreaterThanOrEqual(
      MATRIX_RAIN.longMin,
    );
  });

  it.each(SEEDS)('makes about longRatio of the columns long (seed %d)', (seed) => {
    const { columns } = rainFor(seed);
    const share = columns.filter((column) => column.long).length / columns.length;
    expect(share).toBeGreaterThan(longRatio - 0.05);
    expect(share).toBeLessThan(longRatio + 0.05);
  });

  it.each(SEEDS)(
    'leaves no wide empty stretch of the width without a long column (seed %d)',
    (seed) => {
      const xs = rainFor(seed)
        .columns.filter((column) => column.long)
        .map((column) => column.x)
        .sort((a, b) => a - b);
      const edges = [0, ...xs, WIDTH];
      const gaps = edges.slice(1).map((edge, i) => edge - (edges[i] ?? 0));
      // One pick per equal slice, so two picks are at most ~2 slices apart.
      expect(Math.max(...gaps)).toBeLessThan((WIDTH * 2.5) / xs.length);
    },
  );

  it.each(SEEDS)(
    'gives long columns a period in range, a px trail and no stored glyphs (seed %d)',
    (seed) => {
      for (const column of rainFor(seed).columns.filter((col) => col.long)) {
        expect(column.period).toBeGreaterThanOrEqual(longPeriod[0]);
        expect(column.period).toBeLessThanOrEqual(longPeriod[1]);
        expect(column.y * column.fontSize).toBeLessThan(column.period);
        expect(column.glyphs).toHaveLength(0);
        expect(Math.abs(column.trail * column.fontSize - longTrail)).toBeLessThanOrEqual(
          column.fontSize / 2,
        );
      }
    },
  );

  it('keeps short columns inside the home section with a full trail', () => {
    for (const column of rainFor(9).columns.filter((col) => !col.long)) {
      expect(column.y * column.fontSize).toBeLessThanOrEqual(HOME);
      expect(column.glyphs).toHaveLength(trailLength);
    }
  });

  it('dims long columns more on mobile widths than on desktop', () => {
    const maxLongAlpha = (width: number) =>
      Math.max(
        ...createRain({ width, home: HOME, random: createSeededRandom(5) })
          .columns.filter((column) => column.long)
          .map((column) => column.alpha / MATRIX_RAIN.depths[column.depth].alpha[1]),
      );
    expect(maxLongAlpha(390)).toBeLessThanOrEqual(MATRIX_RAIN.longAlphaMobile);
    expect(maxLongAlpha(1440)).toBeGreaterThan(MATRIX_RAIN.longAlphaMobile);
  });

  it('dims long columns', () => {
    const mid = rainFor(4).columns.filter((column) => column.depth === 'mid');
    const maxLong = Math.max(...mid.filter((column) => column.long).map((column) => column.alpha));
    expect(maxLong).toBeLessThanOrEqual(MATRIX_RAIN.depths.mid.alpha[1] * MATRIX_RAIN.longAlpha);
  });
});

describe('glyphAt', () => {
  it('gives the same glyph for the same seed and row, from the glyph set', () => {
    expect(glyphAt(7, 120)).toBe(glyphAt(7, 120));
    expect(MATRIX_RAIN.glyphs).toContain(glyphAt(7, 120));
  });

  it('varies by row', () => {
    const rows = new Set(Array.from({ length: 40 }, (_, row) => glyphAt(7, row)));
    expect(rows.size).toBeGreaterThan(10);
  });
});

describe('stepRain', () => {
  it('moves every column down by its speed', () => {
    const next = stepRain({ columns: [column()] }, { resetChance: 0.1, random: () => 0.5 });
    expect(next.columns[0]?.y).toBe(1.5);
  });

  it('shifts a new head glyph in when the head enters a new row, capping the trail', () => {
    const next = stepRain(
      { columns: [column({ y: 1.8, speed: 0.5 })] },
      { resetChance: 0.1, random: () => 0.5 },
    );
    expect(next.columns[0]?.glyphs).toHaveLength(trailLength);
    expect(next.columns[0]?.glyphs.slice(1)).toEqual(Array(trailLength - 1).fill('0'));
  });

  it('keeps glyphs while the head stays in the same row', () => {
    const glyphs = column().glyphs;
    const next = stepRain({ columns: [column({ y: 1.1, speed: 0.3 })] }, { resetChance: 0.1 });
    expect(next.columns[0]?.glyphs).toEqual(glyphs);
  });

  it('restarts a short column past its bound when the reset roll hits, not otherwise', () => {
    const hit = stepRain(
      { columns: [column({ y: 11, speed: 1 })] },
      { resetChance: 0.1, random: () => 0.05 },
    );
    const miss = stepRain(
      { columns: [column({ y: 11, speed: 1 })] },
      { resetChance: 0.1, random: () => 0.5 },
    );
    expect(hit.columns[0]?.y).toBe(0);
    expect(miss.columns[0]?.y).toBe(12);
  });

  it('wraps a long column within its period and never restarts it', () => {
    const next = stepRain(
      { columns: [longColumn({ y: 49.5, speed: 1 })] },
      { resetChance: 1, random: () => 0 },
    );
    expect(next.columns[0]?.y).toBeCloseTo(0.5);
  });
});

describe('rebound', () => {
  it('re-targets short columns to the new home height and keeps positions', () => {
    const next = rebound({ columns: [column({ y: 7 })] }, { home: 500 });
    expect(next.columns[0]).toMatchObject({ y: 7, bound: 500 });
  });
});

describe('drawFrame', () => {
  const size = { width: 400, height: 600 };

  function draw(scrollY: number, columns: RainColumn[]) {
    const ctx = {
      clearRect: vi.fn(),
      fillText: vi.fn<(text: string, x: number, y: number) => void>(),
      font: '',
      fillStyle: '',
      shadowColor: '',
      shadowBlur: 0,
      globalAlpha: 1,
    };
    drawFrame(ctx as unknown as CanvasRenderingContext2D, { columns }, size, scrollY);

    return ctx;
  }

  function drawnYs(ctx: ReturnType<typeof draw>): number[] {
    return ctx.fillText.mock.calls.map((call) => call[2]);
  }

  it('offsets a short column head by scrollY', () => {
    // Head at row 100 → page y 1000; scrolled 700 → screen y 300.
    expect(draw(700, [column({ y: 100.2, bound: 5000 })]).fillText).toHaveBeenCalledWith(
      '0',
      0,
      300,
    );
  });

  it('skips short columns scrolled fully out of view', () => {
    expect(draw(5000, [column({ y: 10 })]).fillText).not.toHaveBeenCalled();
    expect(draw(0, [column({ y: 100000 })]).fillText).not.toHaveBeenCalled();
  });

  it('cuts a short column at the home bottom so it never spills into the next section', () => {
    // Bound 100: head at row 12 (y 120) and trail rows 10-11 sit below it; rows above 10 still draw.
    const ys = drawnYs(draw(0, [column({ y: 12, bound: 100 })]));
    expect(ys.length).toBeGreaterThan(0);
    expect(Math.max(...ys)).toBeLessThanOrEqual(90);
  });

  it('repeats a long column head every period, however far down the page', () => {
    // Heads at page y 50, 550, 1050, …; scrolled to 5000 the on-screen ones are 5050 and 5550.
    const ys = drawnYs(draw(5000, [longColumn({ y: 5 })]));
    expect(ys).toContain(5050 - 5000);
    expect(ys).toContain(5550 - 5000);
  });

  it('always has some of a long column on screen, at any scroll position', () => {
    for (const scrollY of [0, 1234, 9999, 55555, 1_000_000]) {
      expect(draw(scrollY, [longColumn({ y: 5 })]).fillText).toHaveBeenCalled();
    }
  });

  it('draws the same glyph for the same page row on every frame', () => {
    const rowGlyph = (scrollY: number) =>
      draw(scrollY, [longColumn({ y: 5 })]).fillText.mock.calls.find(
        (call) => call[2] === 50 - scrollY,
      )?.[0];
    expect(rowGlyph(0)).toBe(glyphAt(1, 5));
    expect(rowGlyph(10)).toBe(rowGlyph(0));
  });

  it('clears the canvas every frame so scrolled trails never smear', () => {
    expect(draw(0, [column()]).clearRect).toHaveBeenCalledWith(0, 0, 400, 600);
  });
});
