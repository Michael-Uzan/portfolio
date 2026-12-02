import type { CSSProperties } from 'react';
import { round } from '@/utils/math.utils';
import { HOME_FLUID } from './home.config';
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

/** CSS variables the mobile hero classes read (`--home-title`, `--home-photo`, …). */
export const HOME_FLUID_VARS = Object.fromEntries(
  Object.entries(HOME_FLUID.sizes).map(([name, size]) => [`--home-${name}`, fluidHeightSize(size)]),
) as CSSProperties;
