import type { CSSProperties } from 'react';
import { FOCUS, HUB, TILE_TEXT } from '@/config/projects.config';
import type { Box } from '@/types/projects.types';

export const CHIP = 'rounded-full border px-2 py-0.5 font-terminal text-sm leading-none';

export const CHIP_TONE = {
  plain: 'border-neutral-500/60 text-neutral-300',
  ai: 'border-matrix bg-matrix text-black',
  hand: 'border-neutral-500/60 bg-neutral-700/40 text-neutral-300',
  stack: 'border-matrix/30 text-matrix/90',
} as const;

export function boxStyle(box: Box): CSSProperties {
  return { left: box.left, top: box.top, width: box.width, height: box.height };
}

/** Focused: straight and bigger. Dimmed: faded. Otherwise it keeps its tilt. */
export function tileStyle(
  box: Box,
  tiltDeg: number,
  focused: boolean,
  dimmed: boolean,
): CSSProperties {
  return {
    ...boxStyle(box),
    transform: focused ? `scale(${FOCUS.scale})` : `rotate(${tiltDeg}deg)`,
    opacity: dimmed ? FOCUS.dimOpacity : 1,
  };
}

export function tileTextStyle(width: number): {
  name: CSSProperties;
  caption: CSSProperties;
  signal: CSSProperties;
  pad: number;
} {
  return {
    name: { fontSize: width * TILE_TEXT.nameRatio },
    caption: { fontSize: width * TILE_TEXT.captionRatio },
    signal: { fontSize: width * TILE_TEXT.signalRatio },
    pad: width * TILE_TEXT.paddingRatio,
  };
}

export function hubTextStyle(diameter: number): {
  count: CSSProperties;
  label: CSSProperties;
  legend: CSSProperties;
} {
  return {
    count: { fontSize: diameter * HUB.countRatio },
    label: { fontSize: diameter * HUB.labelRatio },
    legend: { fontSize: diameter * HUB.legendRatio },
  };
}
