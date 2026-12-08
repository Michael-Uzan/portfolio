import type { CSSProperties } from 'react';
import { ABOUT_MOTION } from '@/config/about.config';

/** `--about-delay` staggers the card animations in about.css. */
export function cardDelayStyle(index: number): CSSProperties {
  return { '--about-delay': `${index * ABOUT_MOTION.cardStaggerMs}ms` } as CSSProperties;
}
