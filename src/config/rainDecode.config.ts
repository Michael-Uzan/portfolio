/**
 * Scroll-driven "decode": rain falls through black, and a soft curtain over the section pulls down behind it.
 * `delay` and `span` are fractions of scroll progress; max delay + max span is 1, so every column is clear at the end.
 */
export const RAIN_DECODE = {
  columnWidthPx: 18,
  fontSizePx: 16,
  /** Trail length per column, in glyphs; varied so the heads never line up. */
  trailRows: [6, 14],
  /** Glyphs kept per column; the trail cycles through them as it falls. */
  glyphCount: 16,
  delay: [0, 0.3],
  span: [0.55, 0.7],
  /** Columns average their timing with this many neighbours each side, so the edge is a slow wave, not a barcode. */
  smoothRadius: 6,
  /** Height of the curtain's soft edge, as a share of the section height. */
  featherRatio: 0.35,
  /** How far each rain head runs ahead of its curtain edge (px), so the page only shows where rain has passed. */
  leadPx: [60, 240],
  /** Trails fade in over this many px below the section top, so they never form a line there. */
  topFadePx: 160,
  coverColor: '#000000',
  scrub: 0.8,
  seed: 1999,
} as const;

/** A section's curtain on scroll: clear before its content reaches the middle of the screen. */
export const SECTION_DECODE_SCROLL = { start: 'top bottom', end: 'top 5%' } as const;
