import { round } from '@/utils/math.utils';
import { HOME_FLUID } from '@/config/home.config';
import type { FluidSize } from './home.types';

/** CSS length that is `min` on short screens, `max` on tall ones, and linear in svh between. */
export function fluidHeightSize({ min, max, maxVw }: FluidSize): string {
  const { fromHeightPx, toHeightPx } = HOME_FLUID;
  const slope = (max - min) / (toHeightPx - fromHeightPx);
  const interceptPx = round(min - slope * fromHeightPx, 3);
  const svh = round(slope * 100, 3);
  const fluid = `clamp(${min}px, calc(${interceptPx}px + ${svh}svh), ${max}px)`;

  return maxVw === undefined ? fluid : `min(${fluid}, ${maxVw}vw)`;
}
