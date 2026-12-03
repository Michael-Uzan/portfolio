import { describe, expect, it } from 'vitest';
import { formatScore, hullLevel, unlockedBoxRem } from './hud.utils';

describe('hud utils', () => {
  it.each([
    [100, 'ok'],
    [61, 'ok'],
    [60, 'warn'],
    [31, 'warn'],
    [30, 'danger'],
    [0, 'danger'],
  ] as const)('hull %i is %s', (hull, level) => {
    expect(hullLevel(hull)).toBe(level);
  });

  it('pads the score to 5 digits', () => {
    expect(formatScore(1700)).toBe('01700');
  });

  it('reserves the unlocked box height from the row count', () => {
    expect(unlockedBoxRem(2)).toBeCloseTo(3.687, 2);
    expect(unlockedBoxRem(3)).toBeCloseTo(5.594, 2);
  });
});
