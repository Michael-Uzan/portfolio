import type { CSSProperties } from 'react';
import { MATRIX_RAIN } from '@/config/matrixRain.config';
import { FALL, FALL_TRAIL, RABBIT_COLORS } from '@/config/rabbit.config';

export const FALLING_RABBIT_STYLE: CSSProperties = {
  width: FALL.sizePx,
  height: FALL.sizePx,
  marginLeft: -FALL.sizePx / 2,
  color: RABBIT_COLORS.fall,
  filter: `drop-shadow(0 0 ${FALL.glowPx}px ${RABBIT_COLORS.fallGlow})`,
};

export const TRAIL_GLYPH_STYLE: CSSProperties = {
  fontSize: FALL_TRAIL.fontPx,
  lineHeight: 1,
  marginLeft: -FALL_TRAIL.fontPx / 2,
  color: MATRIX_RAIN.trailColor,
  fontFamily: MATRIX_RAIN.fontFamily,
};
