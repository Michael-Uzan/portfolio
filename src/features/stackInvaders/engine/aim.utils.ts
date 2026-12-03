import { clamp } from '@/utils/math.utils';

/** Angle from straight up in radians (+ = right), clamped to ±maxAimDeg so a shot never goes sideways or down. dy < 0 is up. */
export function clampAim(dxPx: number, dyPx: number, maxAimDeg: number): number {
  const max = (maxAimDeg * Math.PI) / 180;

  return clamp(Math.atan2(dxPx, -dyPx), -max, max);
}
