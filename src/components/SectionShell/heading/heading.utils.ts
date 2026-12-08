import type { CSSProperties } from 'react';

/** One coloured half of split text; `glowPx` 0 for no glow. */
export function splitHalfStyle(color: string, clipPath: string, glowPx: number): CSSProperties {
  return { color, textShadow: glowPx > 0 ? `0 0 ${glowPx}px ${color}` : 'none', clipPath };
}
