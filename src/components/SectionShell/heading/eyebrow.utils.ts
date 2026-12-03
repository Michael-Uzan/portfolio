import type { CSSProperties } from 'react';
import { EYEBROW_RABBIT_TUNING, RABBIT_COLORS } from '@/config/rabbit.config';

const { sizePx, peekMs, hopMs } = EYEBROW_RABBIT_TUNING;

export const EYEBROW_RABBIT_STYLE = {
  width: sizePx,
  height: sizePx,
  color: RABBIT_COLORS.gray,
  '--eyebrow-peek-ms': `${peekMs}ms`,
  '--eyebrow-hop-ms': `${hopMs}ms`,
} as CSSProperties;
