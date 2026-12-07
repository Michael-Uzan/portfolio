import type { CSSProperties } from 'react';
import { BINARY } from '@/config/journey.config';
import { FALL, RABBIT_COLORS } from '@/config/rabbit.config';
import type { RoutePoint } from '../route/route.types';

export const BINARY_STYLE: CSSProperties = {
  fontSize: BINARY.fontPx,
  filter: BINARY.glow,
};

/** Same rabbit as the seam's. Margins put its feet (bottom centre) on the translated point. */
export const ROUTE_RABBIT_STYLE: CSSProperties = {
  width: FALL.sizePx,
  height: FALL.sizePx,
  marginLeft: -FALL.sizePx / 2,
  marginTop: -FALL.sizePx,
  color: RABBIT_COLORS.fall,
  filter: `drop-shadow(0 0 ${FALL.glowPx}px ${RABBIT_COLORS.fallGlow})`,
  opacity: 0,
};

export function restingRabbitStyle(point: RoutePoint): CSSProperties {
  return {
    ...ROUTE_RABBIT_STYLE,
    opacity: 1,
    transform: `translate(${point.x}px, ${point.y}px)`,
  };
}
