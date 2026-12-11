/** How a seam's rabbit ends: falls through and out, or lands at the seam's bottom. */
export const SEAM_KIND = { fall: 'fall', land: 'land' } as const;

/** What a section's rain shows: one stream headed by the rabbit, a rabbit outline of glyphs, or either. */
export const RAIN_RABBIT = { glyph: 'glyph', outline: 'outline', both: 'both' } as const;

/** Every `RAIN_RABBIT` value, for checking a `data-rain-rabbit` attribute. */
export const RAIN_RABBIT_MODES: readonly string[] = Object.values(RAIN_RABBIT);

/** The tiny rabbit in a section's `// eyebrow` line. */
export const EYEBROW_RABBIT = {
  peek: 'peek',
  hop: 'hop',
  trail: 'trail',
  decode: 'decode',
  zap: 'zap',
  choose: 'choose',
} as const;

/** Eyebrow rabbit animation phase: not reached yet, playing once, or still (reduced motion). */
export const EYEBROW_STATE = { hidden: 'hidden', play: 'play', rest: 'rest' } as const;

/** Who renders the heading: the shell (top of the section) or the section itself (custom placement). */
export const HEADING_PLACEMENT = { shell: 'shell', section: 'section' } as const;

export const GUTTER_SIDE = { left: 'left', right: 'right' } as const;

/** lucide-react 1.77.0 `rabbit` icon paths. The package's per-icon types don't export them; recopy on upgrade. */
export const RABBIT_ICON_PATHS = [
  'M13 16a3 3 0 0 1 2.24 5',
  'M18 12h.01',
  'M18 21h-8a4 4 0 0 1-4-4 7 7 0 0 1 7-7h.2L9.6 6.4a1 1 0 1 1 2.8-2.8L15.8 7h.2c3.3 0 6 2.7 6 6v1a2 2 0 0 1-2 2h-1a3 3 0 0 0-3 3',
  'M20 8.54V4a2 2 0 1 0-4 0v3',
  'M7.612 12.524a3 3 0 1 0-1.6 4.3',
] as const;

/** The icon paths joined into one `Path2D` string. */
export const RABBIT_ICON_PATH = RABBIT_ICON_PATHS.join(' ');

/** Side of the lucide viewBox the paths are drawn in. */
export const RABBIT_ICON_SIZE = 24;
