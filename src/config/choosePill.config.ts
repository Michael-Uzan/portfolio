import { SCROLL_FADE } from './scrollFade.config';

/** Hands photo after the black top/bottom crop (`src/assets/pills/hands-*.webp`). */
export const HANDS_IMAGE = { width: 1600, height: 780 } as const;

/**
 * Where each pill sits on the photo, in % of the photo box: the centre of the hole cut out of
 * each palm, its width, and the angle the pill lies at. Measured on the 1600×780 crop.
 */
export const PILL_SPOTS = {
  red: { leftPct: 28.2, topPct: 51, widthPct: 9.8, rotateDeg: -22 },
  blue: { leftPct: 75.1, topPct: 59.2, widthPct: 10.6, rotateDeg: 24 },
} as const;

/** Pill SVG drawing box; the capsule fills it, so width / height is the capsule's length to thickness. */
export const PILL_VIEWBOX = { width: 230, height: 100 } as const;

/** Capsule details as shares of the drawing box: the seam between halves and the glossy highlight. */
export const PILL_DRAWING = {
  seamInset: 0.08,
  seamOpacity: 0.6,
  seamWidth: 2,
  highlight: { x: 0.12, y: 0.14, width: 0.6, height: 0.16, opacity: 0.4 },
  /** Opacity of the glyphs falling inside, so the capsule colour still reads. */
  codeOpacity: 0.55,
  /** Body gradient: light top, base colour from this point, dark bottom. */
  baseStop: 0.45,
} as const;

/** Smallest tap target around a pill (px); the visible capsule is smaller on phones. */
export const PILL_HIT_MIN_PX = 48;

/** Photo edge fade: solid in the middle, black at every edge, so the photo has no border at any width. */
const HANDS_FADE_SOLID_PCT = 62;

export const HANDS_FADE_MASK = `radial-gradient(ellipse closest-side at center, black ${HANDS_FADE_SOLID_PCT}%, transparent 100%)`;

/** Slow idle float of each pill: a small sway plus drift, red and blue out of phase. */
export const PILL_SWAY = {
  rotateDeg: 6,
  driftPx: 3,
  durationS: 4.5,
  /** Blue starts this much later, so the two never move in step. */
  phaseS: 1.8,
  ease: 'sine.inOut',
} as const;

/** Falling glyph columns inside each capsule (the poster look). */
export const PILL_CODE = {
  columns: 10,
  rows: 13,
  /** Seconds for one column to fall its own height; each column gets a step slower. */
  fallS: 2.4,
  fallStepS: 0.35,
  /** Fixed seeds so each pill always shows the same glyphs. */
  seeds: { red: 1, blue: 2 },
} as const;

/**
 * Click effect when a pill is picked: a short flash with electric arcs, then the pill bursts into its
 * own glyphs, which fall away like rain. Distances in px from the pill's centre.
 */
export const PILL_BURST = {
  glyphs: 20,
  /** How far each glyph flies out, and how far it then falls. */
  distancePx: [36, 95],
  fallPx: [60, 130],
  /** Glyphs fly out flatter than a circle, like the capsule. */
  verticalSquash: 0.6,
  /** Random turn added to each glyph's evenly spaced angle (radians). */
  angleJitter: 0.35,
  /** Each glyph spins this far at most (deg). */
  spinDeg: 90,
  burstS: 0.35,
  fallS: 0.9,
  /** The burst starts a little after the flash. */
  burstDelayS: 0.05,
  flashS: 0.4,
  /** The flash grows from this scale to `flashEndScale` as it fades. */
  flashStartScale: 0.7,
  flashEndScale: 1.7,
  arcs: 5,
  arcSegments: 5,
  arcLengthPx: [26, 54],
  arcWidthPx: 2,
  /** Sideways kink of each arc joint (px), the lightning zig-zag. */
  arcJitterPx: 7,
  /** Arcs blink on and off this many times, each this long. */
  arcFlickers: 3,
  arcFlickerS: 0.05,
} as const;

/** After a pick, scroll the panel into view once the flash has been seen. */
export const PANEL_REVEAL = {
  delayMs: 450,
  /** Gap left between the panel and the screen edge. */
  marginPx: 16,
} as const;

/** Title colours: red half over the red rain, blue half over the blue. */
export const CHOOSE_TITLE_SPLIT = {
  left: 'var(--color-pill-red)',
  right: 'var(--color-pill-blue)',
} as const;

/** Light border around the QR code, in modules; scanners need some to find the code. */
export const QR_QUIET_MODULES = 2;

/**
 * Last section, and it grows when a panel opens: fade by its bottom edge, and only once the footer
 * has most of the screen, so the panel never blurs while it is being read.
 */
export const CHOOSE_FADE = { ...SCROLL_FADE, start: 'bottom 20%', end: 'bottom top' } as const;
