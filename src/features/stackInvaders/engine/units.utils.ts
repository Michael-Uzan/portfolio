import { ARENA_FULL_PCT } from './game.consts';
import type { Point } from './game.types';

export function pctToPx(pct: number, size: number): number {
  return (pct / ARENA_FULL_PCT) * size;
}

export function pxToPct(px: number, size: number): number {
  return (px / size) * ARENA_FULL_PCT;
}

/** Client px (mouse/touch) to a point in arena %. */
export function toArenaPoint(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): Point {
  return {
    x: pxToPct(clientX - rect.left, rect.width),
    y: pxToPct(clientY - rect.top, rect.height),
  };
}
