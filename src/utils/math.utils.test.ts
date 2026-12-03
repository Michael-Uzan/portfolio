import { describe, expect, it } from 'vitest';
import { clamp, easeInOutQuad, round } from './math.utils';

describe('round', () => {
  it.each([
    [1.26, 1, 1.3],
    [1.24, 1, 1.2],
    [1.5, 0, 2],
    [-1.26, 1, -1.3],
  ])('round(%d, %d) → %d', (value, decimals, expected) => {
    expect(round(value, decimals)).toBe(expected);
  });
});

describe('clamp', () => {
  it.each([
    [5, 0, 10, 5],
    [-1, 0, 10, 0],
    [11, 0, 10, 10],
  ])('clamp(%d, %d, %d) → %d', (value, min, max, expected) => {
    expect(clamp(value, min, max)).toBe(expected);
  });
});

describe('easeInOutQuad', () => {
  it('starts at 0, passes 0.5 at the middle and ends at 1', () => {
    expect(easeInOutQuad(0)).toBe(0);
    expect(easeInOutQuad(0.25)).toBe(0.125);
    expect(easeInOutQuad(0.5)).toBe(0.5);
    expect(easeInOutQuad(1)).toBe(1);
  });
});
