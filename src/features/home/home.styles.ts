import type { CSSProperties } from 'react';
import { HOME_FLUID } from '@/config/home.config';
import { fluidHeightSize } from './home.utils';

/** CSS variables the mobile hero classes read (`--home-title`, `--home-photo`, …). */
export const HOME_FLUID_VARS = Object.fromEntries(
  Object.entries(HOME_FLUID.sizes).map(([name, size]) => [`--home-${name}`, fluidHeightSize(size)]),
) as CSSProperties;
