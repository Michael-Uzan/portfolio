import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { clamp } from '@/utils/math.utils';
import { ARENA_FULL_PCT } from './game.consts';
import type { ArenaSize, Point } from './game.types';
import { pctToPx } from './units.utils';

export function isOffArena({ x, y }: Point): boolean {
  const { laserCullMarginPct: margin } = STACK_INVADERS;
  const low = -margin;
  const high = ARENA_FULL_PCT + margin;

  return x < low || x > high || y < low || y > high;
}

export function closestPointOnSegment(point: Point, segStart: Point, segEnd: Point): Point {
  const segDir = { x: segEnd.x - segStart.x, y: segEnd.y - segStart.y };
  const lengthSq = segDir.x * segDir.x + segDir.y * segDir.y;
  if (lengthSq === 0) {
    return segStart;
  }
  const dot = (point.x - segStart.x) * segDir.x + (point.y - segStart.y) * segDir.y;
  const projection = clamp(dot / lengthSq, 0, 1);

  return { x: segStart.x + projection * segDir.x, y: segStart.y + projection * segDir.y };
}

/** Distance in px from a point (arena %) to the segment, so a fast laser cannot skip a bug between frames. */
export function segmentDistancePx(
  point: Point,
  segStart: Point,
  segEnd: Point,
  arena: ArenaSize,
): number {
  const toPx = (pointPct: Point): Point => ({
    x: pctToPx(pointPct.x, arena.width),
    y: pctToPx(pointPct.y, arena.height),
  });
  const pointPx = toPx(point);
  const closest = closestPointOnSegment(pointPx, toPx(segStart), toPx(segEnd));

  return Math.hypot(pointPx.x - closest.x, pointPx.y - closest.y);
}
