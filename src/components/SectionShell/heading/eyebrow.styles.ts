import type { CSSProperties } from 'react';
import { EYEBROW_RABBIT_TUNING, RABBIT_COLORS } from '@/config/rabbit.config';

export const EYEBROW_RABBIT_STYLE = {
  width: EYEBROW_RABBIT_TUNING.sizePx,
  height: EYEBROW_RABBIT_TUNING.sizePx,
  color: RABBIT_COLORS.gray,
  '--eyebrow-peek-ms': `${EYEBROW_RABBIT_TUNING.peekMs}ms`,
  '--eyebrow-hop-ms': `${EYEBROW_RABBIT_TUNING.hopMs}ms`,
  '--eyebrow-trail-ms': `${EYEBROW_RABBIT_TUNING.trailMs}ms`,
  '--eyebrow-trail-lift': `${-EYEBROW_RABBIT_TUNING.trailLiftPx}px`,
} as CSSProperties;

export const EYEBROW_TRAIL_STYLE = {
  top: -EYEBROW_RABBIT_TUNING.trailLiftPx,
  color: RABBIT_COLORS.gray,
  '--eyebrow-trail-fade-ms': `${EYEBROW_RABBIT_TUNING.trailFadeMs}ms`,
} as CSSProperties;
