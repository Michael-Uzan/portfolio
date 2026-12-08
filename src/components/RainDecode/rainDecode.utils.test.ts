import { describe, expect, it } from 'vitest';
import { RAIN_DECODE } from '@/config/rainDecode.config';
import { createSeededRandom } from '@/utils/random.utils';
import { columnPositions, columnReveal, createDecodeColumns } from './rainDecode.utils';

const WIDTHS = [360, 390, 768, 1440, 2560] as const;

function columnsFor(width: number) {
  return createDecodeColumns(width, createSeededRandom(RAIN_DECODE.seed));
}

describe('createDecodeColumns', () => {
  it.each(WIDTHS)('covers the full width of %ipx', (width) => {
    const columns = columnsFor(width);
    const last = columns.at(-1);

    expect(columns[0]?.x).toBe(0);
    expect((last?.x ?? 0) + RAIN_DECODE.columnWidthPx).toBeGreaterThanOrEqual(width);
  });

  it('adds columns as the screen gets wider', () => {
    expect(columnsFor(1440).length).toBeGreaterThan(columnsFor(390).length);
  });

  it('keeps every column inside the scroll range', () => {
    const columns = columnsFor(1440);

    expect(columns.every((column) => column.delay + column.span <= 1)).toBe(true);
    expect(columns.every((column) => column.span >= RAIN_DECODE.span[0])).toBe(true);
  });

  it('keeps neighbouring columns close in timing, so the edge is a wave', () => {
    const columns = columnsFor(1440);
    const jumps = columns.slice(1).map((column, index) => {
      const previous = columns[index];

      return Math.abs(column.delay - (previous?.delay ?? 0));
    });

    expect(Math.max(...jumps)).toBeLessThan(0.05);
  });

  it('leads every column with rain at its own distance and length', () => {
    const columns = columnsFor(1440);
    const [minLead, maxLead] = RAIN_DECODE.leadPx;
    const [minRows, maxRows] = RAIN_DECODE.trailRows;

    expect(columns.every((column) => column.leadPx >= minLead && column.leadPx <= maxLead)).toBe(
      true,
    );
    expect(
      columns.every((column) => column.trailRows >= minRows && column.trailRows <= maxRows),
    ).toBe(true);
    expect(new Set(columns.map((column) => column.trailRows)).size).toBeGreaterThan(1);
  });
});

describe('columnReveal', () => {
  const columns = columnsFor(1440);

  it('reveals nothing before scrolling', () => {
    expect(columns.every((column) => columnReveal(0, column) === 0)).toBe(true);
  });

  it('reveals everything at the end', () => {
    expect(columns.every((column) => columnReveal(1, column) === 1)).toBe(true);
  });

  it('only grows as progress grows', () => {
    const steps = Array.from({ length: 21 }, (_, index) => index / 20);

    for (const column of columns) {
      const reveals = steps.map((progress) => columnReveal(progress, column));
      const sorted = [...reveals].sort((a, b) => a - b);

      expect(reveals).toEqual(sorted);
    }
  });

  it('does not reveal every column at the same pace', () => {
    const midway = new Set(columns.map((column) => columnReveal(0.4, column)));

    expect(midway.size).toBeGreaterThan(1);
  });
});

describe('columnPositions', () => {
  const height = 900;
  const columns = columnsFor(1440);

  it('keeps the whole column black before it starts', () => {
    expect(columns.every((column) => columnPositions(0, column, height).edgeY <= 0)).toBe(true);
  });

  it('always runs the rain ahead of the curtain edge', () => {
    for (const column of columns) {
      for (const reveal of [0.1, 0.4, 0.7, 0.95]) {
        const { headY, edgeY } = columnPositions(reveal, column, height);

        expect(headY - edgeY).toBe(column.leadPx);
      }
    }
  });

  it('leaves nothing on screen once done', () => {
    for (const column of columns) {
      const { headY, fadeTop } = columnPositions(1, column, height);

      expect(fadeTop).toBeGreaterThanOrEqual(height);
      expect(headY - column.trailRows * RAIN_DECODE.fontSizePx).toBeGreaterThanOrEqual(height);
    }
  });
});
