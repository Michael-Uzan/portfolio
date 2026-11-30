import { describe, expect, it, vi } from 'vitest';
import { MATRIX_RAIN } from '@/config/matrixRain.config';
import { createSeededRandom } from '@/utils/random.utils';
import type { RainColumn } from './MatrixRain.types';
import { createRain, pickEvenly, rebound, stepRain } from './rain';
import { drawFrame } from './rain.utils';

const { longRatio, longTrail, trailLength } = MATRIX_RAIN;
const SEEDS = Array.from({ length: 25 }, (_, i) => i + 1);
const WIDTH = 1280;
const HOME = 800;
const PAGE = 4000;

function column(overrides: Partial<RainColumn> = {}): RainColumn {
  return {
    x: 0,
    depth: 'mid',
    fontSize: 10,
    alpha: 1,
    y: 1,
    speed: 0.5,
    bound: 100,
    long: false,
    glyphs: Array<string>(trailLength).fill('0'),
    ...overrides,
  };
}

describe('pickEvenly', () => {
  it.each(SEEDS)('picks the rounded ratio, one per equal slice (seed %d)', (seed) => {
    const count = 90;
    const picks = [...pickEvenly(count, longRatio, createSeededRandom(seed))];
    expect(picks).toHaveLength(Math.round(count * longRatio));
    // Each pick lands in its own slice, so none can share a neighbour's slice.
    picks.forEach((pick, k) => {
      expect(pick).toBeGreaterThanOrEqual(Math.floor((k * count) / picks.length));
      expect(pick).toBeLessThan(Math.floor(((k + 1) * count) / picks.length));
    });
  });
});

describe('createRain long columns', () => {
  it.each(SEEDS)(
    'makes about longRatio of the columns long, bounded to the page (seed %d)',
    (seed) => {
      const { columns } = createRain({
        width: WIDTH,
        home: HOME,
        page: PAGE,
        random: createSeededRandom(seed),
      });
      const long = columns.filter((c) => c.long);
      expect(long.length / columns.length).toBeGreaterThan(longRatio - 0.05);
      expect(long.length / columns.length).toBeLessThan(longRatio + 0.05);
      expect(long.every((c) => c.bound === PAGE)).toBe(true);
      expect(columns.filter((c) => !c.long).every((c) => c.bound === HOME)).toBe(true);
    },
  );

  it.each(SEEDS)(
    'spreads long columns across the width, none of 4 quarters empty (seed %d)',
    (seed) => {
      const { columns } = createRain({
        width: WIDTH,
        home: HOME,
        page: PAGE,
        random: createSeededRandom(seed),
      });
      const quarters = [0, 0, 0, 0];
      for (const { x } of columns.filter((c) => c.long)) {
        const quarter = Math.min(3, Math.floor((x / WIDTH) * 4));
        quarters[quarter] = (quarters[quarter] ?? 0) + 1;
      }
      expect(quarters.every((n) => n > 0)).toBe(true);
    },
  );

  it('starts every column inside its own bound with a full trail', () => {
    const { columns } = createRain({
      width: WIDTH,
      home: HOME,
      page: PAGE,
      random: createSeededRandom(9),
    });
    for (const c of columns) {
      expect(c.y * c.fontSize).toBeLessThanOrEqual(c.bound);
      expect(c.glyphs).toHaveLength(c.long ? Math.round(longTrail / c.fontSize) : trailLength);
    }
  });

  it.each(SEEDS)(
    'gives long columns the same trail length in px at every depth (seed %d)',
    (seed) => {
      const { columns } = createRain({
        width: WIDTH,
        home: HOME,
        page: PAGE,
        random: createSeededRandom(seed),
      });
      for (const c of columns.filter((col) => col.long)) {
        expect(Math.abs(c.glyphs.length * c.fontSize - longTrail)).toBeLessThanOrEqual(
          c.fontSize / 2,
        );
      }
    },
  );

  it.each(SEEDS)('starts long columns one per equal slice of the page height (seed %d)', (seed) => {
    const { columns } = createRain({
      width: WIDTH,
      home: HOME,
      page: PAGE,
      random: createSeededRandom(seed),
    });
    const long = columns.filter((c) => c.long);
    const slices = long.map((c) => Math.floor(((c.y * c.fontSize) / PAGE) * long.length));
    expect(new Set(slices).size).toBe(long.length);
  });

  it('dims long columns', () => {
    const { columns } = createRain({
      width: WIDTH,
      home: HOME,
      page: PAGE,
      random: createSeededRandom(4),
    });
    const mid = columns.filter((c) => c.depth === 'mid');
    const maxLong = Math.max(...mid.filter((c) => c.long).map((c) => c.alpha));
    expect(maxLong).toBeLessThanOrEqual(MATRIX_RAIN.depths.mid.alpha[1] * MATRIX_RAIN.longAlpha);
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
    expect(next.columns[0]?.glyphs[0]).not.toBe('');
  });

  it('keeps a long column at its own trail length as it falls', () => {
    const glyphs = Array<string>(50).fill('0');
    const next = stepRain(
      { columns: [column({ long: true, y: 1.8, speed: 1.5, glyphs })] },
      { resetChance: 0.1, random: () => 0.5 },
    );
    expect(next.columns[0]?.glyphs).toHaveLength(50);
  });

  it('keeps glyphs while the head stays in the same row', () => {
    const glyphs = column().glyphs;
    const next = stepRain({ columns: [column({ y: 1.1, speed: 0.3 })] }, { resetChance: 0.1 });
    expect(next.columns[0]?.glyphs).toEqual(glyphs);
  });

  it('restarts a column past its own bound when the reset roll hits', () => {
    const next = stepRain(
      { columns: [column({ y: 11, speed: 1 })] },
      { resetChance: 0.1, random: () => 0.05 },
    );
    expect(next.columns[0]?.y).toBe(0);
  });

  it('keeps falling past the bound when the reset roll misses', () => {
    const next = stepRain(
      { columns: [column({ y: 11, speed: 1 })] },
      { resetChance: 0.1, random: () => 0.5 },
    );
    expect(next.columns[0]?.y).toBe(12);
  });

  it('lets a long column fall through the home bound without restarting', () => {
    const next = stepRain(
      { columns: [column({ long: true, bound: PAGE, y: 100, speed: 1 })] },
      { resetChance: 1, random: () => 0 },
    );
    expect(next.columns[0]?.y).toBe(101);
  });
});

describe('rebound', () => {
  it('re-targets bounds by column kind and keeps positions', () => {
    const next = rebound(
      { columns: [column({ y: 7 }), column({ y: 9, long: true, bound: 1 })] },
      { home: 500, page: 9000 },
    );
    expect(next.columns.map((c) => [c.y, c.bound])).toEqual([
      [7, 500],
      [9, 9000],
    ]);
  });
});

describe('drawFrame', () => {
  function fakeContext() {
    return {
      clearRect: vi.fn(),
      fillText: vi.fn(),
      font: '',
      fillStyle: '',
      shadowColor: '',
      shadowBlur: 0,
      globalAlpha: 1,
    };
  }
  const size = { width: 400, height: 600 };

  function draw(scrollY: number, columns: RainColumn[]) {
    const ctx = fakeContext();
    drawFrame(ctx as unknown as CanvasRenderingContext2D, { columns }, size, scrollY);

    return ctx;
  }

  it('offsets the head by scrollY', () => {
    // Head at row 100 → page y 1000; scrolled 700 → screen y 300.
    const ctx = draw(700, [column({ y: 100.2 })]);
    expect(ctx.fillText).toHaveBeenCalledWith('0', 0, 300);
  });

  it('skips columns scrolled fully out of view', () => {
    expect(draw(5000, [column({ y: 10 })]).fillText).not.toHaveBeenCalled();
    expect(draw(0, [column({ y: 100000 })]).fillText).not.toHaveBeenCalled();
  });

  it('clears the canvas every frame so scrolled trails never smear', () => {
    expect(draw(0, [column()]).clearRect).toHaveBeenCalledWith(0, 0, 400, 600);
  });
});
