import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { HULL_LEVEL } from './hud.consts';
import type { HullLevel } from './hud.types';

export function hullLevel(hull: number): HullLevel {
  if (hull > STACK_INVADERS.hull.okAbove) {
    return HULL_LEVEL.ok;
  }
  if (hull > STACK_INVADERS.hull.warnAbove) {
    return HULL_LEVEL.warn;
  }

  return HULL_LEVEL.danger;
}

export function formatScore(score: number): string {
  return String(score).padStart(STACK_INVADERS.scoreDigits, '0');
}

/** Box height in rem for `rows` tag rows, so the box never changes size as tags arrive. */
export function unlockedBoxRem(rows: number): number {
  const { row, gap, padding } = STACK_INVADERS.unlockedRowRem;

  return rows * row + (rows - 1) * gap + padding;
}
