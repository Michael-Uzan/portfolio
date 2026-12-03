import { describe, expect, it } from 'vitest';
import { pctToPx, pxToPct, toArenaPoint } from './units.utils';

describe('pctToPx / pxToPct', () => {
  it('scales a percent of the arena size to px', () => {
    expect(pctToPx(25, 400)).toBe(100);
    expect(pctToPx(100, 640)).toBe(640);
    expect(pctToPx(-10, 200)).toBe(-20);
  });

  it('scales px back to a percent of the arena size', () => {
    expect(pxToPct(100, 400)).toBe(25);
    expect(pxToPct(640, 640)).toBe(100);
  });

  it('round-trips', () => {
    expect(pxToPct(pctToPx(37, 480), 480)).toBeCloseTo(37);
  });
});

describe('toArenaPoint', () => {
  it('converts client px to arena %', () => {
    expect(toArenaPoint(150, 250, { left: 100, top: 200, width: 200, height: 100 })).toEqual({
      x: 25,
      y: 50,
    });
  });
});
