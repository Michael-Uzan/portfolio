import { describe, expect, it } from 'vitest';
import { MATRIX_RAIN } from '@/config/matrixRain.config';
import { RAIN_SIDE } from '@/consts/rain.consts';
import { createSeededRandom } from '@/utils/random.utils';
import type { RainBand, RainColumn, RainState } from './MatrixRain.types';
import { createRain, stepRain } from './rain';
import { applyBands, createBandColumns, trailStyle } from './rainBands';
import { drawFrame } from './rain.utils';

const WIDTH = 1000;
const BAND: RainBand = { top: 400, bottom: 900, dim: null };
const { palette, dimAlpha } = MATRIX_RAIN.band;

function bandColumns(state: RainState): RainColumn[] {
  return state.columns.filter((column) => column.band >= 0);
}

describe('trailStyle', () => {
  it('is red on the left half of a band and blue on the right', () => {
    expect(trailStyle(10, 500, WIDTH, [BAND])).toEqual({ color: palette.left, alpha: 1 });
    expect(trailStyle(600, 500, WIDTH, [BAND])).toEqual({ color: palette.right, alpha: 1 });
  });

  it('stays green outside every band', () => {
    expect(trailStyle(10, 100, WIDTH, [BAND])).toEqual({
      color: MATRIX_RAIN.trailColor,
      alpha: 1,
    });
  });

  it('dims the side the visitor did not pick', () => {
    const dimmed = [{ ...BAND, dim: RAIN_SIDE.left }];
    expect(trailStyle(10, 500, WIDTH, dimmed)).toEqual({ color: palette.left, alpha: dimAlpha });
    expect(trailStyle(600, 500, WIDTH, dimmed)).toEqual({ color: palette.right, alpha: 1 });
  });
});

describe('createBandColumns', () => {
  it('makes short columns that fall only through the band', () => {
    const columns = createBandColumns(WIDTH, BAND, 0, createSeededRandom(3));
    expect(columns.length).toBeGreaterThanOrEqual(1);
    for (const column of columns) {
      expect(column).toMatchObject({ long: false, top: 400, bound: 900, band: 0 });
      expect(column.y * column.fontSize).toBeGreaterThanOrEqual(400);
      expect(column.y * column.fontSize).toBeLessThan(900);
    }
  });

  it('restarts a band column at the band top, not the page top', () => {
    const [first] = createBandColumns(WIDTH, BAND, 0, createSeededRandom(3));
    if (!first) {
      throw new Error('no band column');
    }
    const past = { ...first, y: 2000 / first.fontSize };
    const next = stepRain({ columns: [past] }, { resetChance: 1, random: () => 0 });
    expect(next.columns[0]?.y).toBe(400 / first.fontSize);
  });
});

describe('applyBands', () => {
  const base = () => createRain({ width: WIDTH, home: 800, random: createSeededRandom(5) });

  it('adds band columns and keeps the home columns', () => {
    const home = base();
    const next = applyBands(home, [BAND], WIDTH, createSeededRandom(1));
    expect(bandColumns(next).length).toBeGreaterThan(0);
    expect(next.columns.length - bandColumns(next).length).toBe(home.columns.length);
    expect(next.bands).toEqual([BAND]);
  });

  it('carries the falling drops along when the band moves, without re-rolling them', () => {
    const first = applyBands(base(), [BAND], WIDTH, createSeededRandom(1));
    const SHIFT = 200;
    const moved = applyBands(first, [{ top: 600, bottom: 1100, dim: null }], WIDTH);
    const before = bandColumns(first);
    const after = bandColumns(moved);
    expect(after).toHaveLength(before.length);
    after.forEach((column, index) => {
      const old = before[index];
      expect(column).toMatchObject({ top: 600, bound: 1100, x: old?.x, seed: old?.seed });
      expect(column.y * column.fontSize).toBeCloseTo((old?.y ?? 0) * column.fontSize + SHIFT);
    });
  });

  it('rebuilds band columns when the number of bands changes', () => {
    const first = applyBands(base(), [BAND], WIDTH, createSeededRandom(1));
    expect(bandColumns(applyBands(first, [], WIDTH))).toHaveLength(0);
  });

  it('only updates the dim side when the band stays put', () => {
    const first = applyBands(base(), [BAND], WIDTH, createSeededRandom(1));
    const dimmed = applyBands(first, [{ ...BAND, dim: RAIN_SIDE.right }], WIDTH);
    expect(bandColumns(dimmed)).toEqual(bandColumns(first));
    expect(dimmed.bands?.[0]?.dim).toBe(RAIN_SIDE.right);
  });
});

describe('drawFrame with bands', () => {
  it('paints band trails in the side colour and never above the band top', () => {
    const [column] = createBandColumns(WIDTH, BAND, 0, createSeededRandom(3));
    if (!column) {
      throw new Error('no band column');
    }
    // Head 6 rows into the band: the trail behind it reaches above the band top, which must stay clipped.
    const HEAD_ROWS_IN = 6;
    const atTop = { ...column, x: 10, y: Math.ceil(400 / column.fontSize) + HEAD_ROWS_IN };
    const styles: { style: string; y: number }[] = [];
    const ctx = {
      clearRect: () => undefined,
      fillText(_text: string, _x: number, y: number) {
        styles.push({ style: ctx.fillStyle, y });
      },
      font: '',
      fillStyle: '',
      shadowColor: '',
      shadowBlur: 0,
      globalAlpha: 1,
    };
    drawFrame(
      ctx as unknown as CanvasRenderingContext2D,
      { columns: [atTop], bands: [BAND] },
      { width: WIDTH, height: 1200 },
      0,
    );
    const trail = styles.filter((entry) => entry.style !== MATRIX_RAIN.headColor);
    expect(trail.length).toBeGreaterThan(0);
    for (const entry of trail) {
      expect(entry.style).toBe(palette.left);
      expect(entry.y).toBeGreaterThanOrEqual(400);
    }
  });
});
