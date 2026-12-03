import type { ArenaSize } from './game.types';
import { pxToPct } from './units.utils';

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/** Same px speed whatever the aim, so each axis is converted to %/s by its own arena size. */
export function laserVelocityPct(
  angleRad: number,
  speedPx: number,
  arena: ArenaSize,
): { vx: number; vy: number } {
  return {
    vx: pxToPct(Math.sin(angleRad) * speedPx, arena.width),
    vy: pxToPct(-Math.cos(angleRad) * speedPx, arena.height),
  };
}
