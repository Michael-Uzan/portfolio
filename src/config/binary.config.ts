import type { CSSProperties } from 'react';

/** `1010…` glyphs in VT323: the Journey route and the Projects spokes. */
export const BINARY = {
  fontPx: 14,
  /** Fixed advance per digit; `textLength` enforces it even with the fallback font. */
  charPx: 7,
  glow: 'drop-shadow(0 0 4px rgb(74 222 128 / 0.6))',
} as const;

export const BINARY_STYLE: CSSProperties = {
  fontSize: BINARY.fontPx,
  filter: BINARY.glow,
};
