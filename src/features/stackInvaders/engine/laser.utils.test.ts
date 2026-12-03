import { describe, expect, it } from 'vitest';
import { laserVelocityPct, radToDeg } from './laser.utils';

const ARENA = { width: 400, height: 200 };

describe('laserVelocityPct', () => {
  it('straight up has no sideways speed and moves up the screen', () => {
    const { vx, vy } = laserVelocityPct(0, 100, ARENA);
    expect(vx).toBeCloseTo(0);
    expect(vy).toBeLessThan(0);
  });

  it('at 90 degrees moves only sideways', () => {
    const { vx, vy } = laserVelocityPct(Math.PI / 2, 100, ARENA);
    expect(vx).toBeGreaterThan(0);
    expect(vy).toBeCloseTo(0);
  });

  it('scales the same px speed by each axis size', () => {
    expect(laserVelocityPct(Math.PI / 2, 100, ARENA).vx).toBeCloseTo(25);
    expect(laserVelocityPct(0, 100, ARENA).vy).toBeCloseTo(-50);
  });
});

describe('radToDeg', () => {
  it('converts radians to degrees', () => {
    expect(radToDeg(Math.PI)).toBeCloseTo(180);
    expect(radToDeg(Math.PI / 2)).toBeCloseTo(90);
  });
});
