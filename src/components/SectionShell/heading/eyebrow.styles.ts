import type { CSSProperties } from 'react';
import { EYEBROW_RABBIT_TUNING, RABBIT_COLORS } from '@/config/rabbit.config';

export const EYEBROW_RABBIT_STYLE = {
  width: EYEBROW_RABBIT_TUNING.sizePx,
  height: EYEBROW_RABBIT_TUNING.sizePx,
  color: RABBIT_COLORS.gray,
  '--eyebrow-peek-ms': `${EYEBROW_RABBIT_TUNING.peekMs}ms`,
  '--eyebrow-hop-ms': `${EYEBROW_RABBIT_TUNING.hopMs}ms`,
} as CSSProperties;
