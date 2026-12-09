import type { CSSProperties } from 'react';
import { ABOUT_MOTION } from '@/config/about.config';

/** about.css picks one of these as `--about-delay`: short when stacked, longer from `md` up. */
export function cardDelayStyle(index: number): CSSProperties {
  return {
    '--about-delay-stacked': `${index * ABOUT_MOTION.cardStaggerStackedMs}ms`,
    '--about-delay-wide': `${index * ABOUT_MOTION.cardStaggerMs}ms`,
  } as CSSProperties;
}
