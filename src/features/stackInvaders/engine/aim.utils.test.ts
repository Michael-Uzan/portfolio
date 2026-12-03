import { describe, expect, it } from 'vitest';
import { clampAim } from './aim.utils';

function deg(radians: number): number {
  return Math.round((radians * 180) / Math.PI);
}

describe('clampAim', () => {
  it('straight up is 0', () => {
    expect(deg(clampAim(0, -100, 75))).toBe(0);
  });

  it('up-right at 45° stays 45°', () => {
    expect(deg(clampAim(100, -100, 75))).toBe(45);
  });

  it('up-left is negative', () => {
    expect(deg(clampAim(-100, -100, 75))).toBe(-45);
  });

  it('a nearly flat shot is clamped to the cone edge', () => {
    expect(deg(clampAim(100, -5, 75))).toBe(75);
  });

  it('a click below-right fires up-right at the cone edge, never down', () => {
    expect(deg(clampAim(50, 80, 75))).toBe(75);
  });

  it('a click below-left fires up-left at the cone edge', () => {
    expect(deg(clampAim(-50, 80, 75))).toBe(-75);
  });

  it('a click straight under the ship goes to one edge, not down', () => {
    expect(Math.abs(deg(clampAim(0, 80, 75)))).toBe(75);
  });
});
