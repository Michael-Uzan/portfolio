import type { SeamKind } from '@/types/rabbit.types';
import { HANDOFF } from './handoff.config';

/** Empty black gap between sections where the rabbit falls. */
export const SEAM = {
  heightSvh: 35,
  /** Reduced motion: no fall, so the gap only needs room for a still rabbit. */
  reducedHeightSvh: 12,
} as const;

/**
 * ScrollTrigger range per seam kind. A fall starts once the seam is 20% up the screen and runs until its
 * bottom is 20% from the top. The landing seam starts as soon as it enters (so the landing isn't rushed) and
 * ends when its bottom, which is Journey's top, reaches the hand-off line. Journey's rabbit takes over there.
 */
export const SEAM_RANGE = {
  fall: { start: 'top 80%', end: 'bottom 20%' },
  land: { start: 'top bottom', end: `bottom ${HANDOFF.line}` },
} as const satisfies Record<SeamKind, { start: string; end: string }>;

/** The falling rabbit: Alice-style sway plus a tumble. */
export const FALL = {
  sizePx: 48,
  /** Side-to-side swings over one seam. */
  swings: 1.5,
  swayMaxPx: 120,
  /** Sway never wider than this share of the viewport width (a 344px Fold gets ~69px). */
  swayViewportRatio: 0.2,
  turnsDeg: 540,
  /** Opacity ramps over the first and last 1/edgeFade of progress. */
  edgeFade: 6,
  glowPx: 6,
} as const;

/** Katakana trail following the falling rabbit's curve. */
export const FALL_TRAIL = {
  count: 7,
  /** Progress gap between trail glyphs. */
  step: 0.035,
  alphaStart: 0.7,
  alphaStep: 0.09,
  /** On a landing seam the trail is gone by this progress, fading over 1 / landFadeRate before it. */
  landFadeEnd: 0.95,
  landFadeRate: 8,
  fontPx: 13,
  rerollMs: 120,
  rerollChance: 0.3,
} as const;

export const RABBIT_COLORS = {
  fall: '#ffffff',
  fallGlow: 'rgb(255 255 255 / 0.7)',
  gray: '#8a8a8a',
} as const;

export const EYEBROW_RABBIT_TUNING = {
  sizePx: 16,
  peekMs: 2400,
  hopMs: 1800,
  trailMs: 2000,
  decodeMs: 1800,
  zapMs: 2200,
  /** Px between the zap rabbit and the bug it shoots. */
  zapReachPx: 28,
  chooseMs: 2400,
  /** Px the choose rabbit hops to each side, and how high, so it clears the eyebrow text. */
  chooseHopPx: 14,
  chooseLiftPx: 14,
  /** How long one trail bit takes to fade out. */
  trailFadeMs: 900,
  /** Px the trail rabbit and its bits run above the eyebrow text. */
  trailLiftPx: 12,
  /** Px between the eyebrow text's end and the hop rabbit's resting spot. */
  hopGapPx: 6,
  /**
   * Peek waits until the eyebrow is in the top 15% of the screen, because Bullet Time fades its heading in late.
   * Decode waits for the top 30%, because About's rain curtain covers its heading until then.
   */
  playRootMargin: {
    peek: '0px 0px -85% 0px',
    hop: '0px',
    trail: '0px',
    decode: '0px 0px -70% 0px',
    zap: '0px',
    choose: '0px',
  },
} as const;

/** Glyphs the decode rabbit flickers through before it locks in. */
const DECODE = {
  glyphs: 'ｱ7ﾈ0ﾐ1',
  /** Share of the run spent on glyphs; the rabbit locks in after it (matches the CSS keyframes). */
  span: 0.7,
} as const;

export const EYEBROW_DECODE_STEP_MS = Math.round(
  (EYEBROW_RABBIT_TUNING.decodeMs * DECODE.span) / Array.from(DECODE.glyphs).length,
);

export const EYEBROW_DECODE_GLYPHS = Array.from(DECODE.glyphs, (glyph, index) => ({
  glyph,
  delayMs: index * EYEBROW_DECODE_STEP_MS,
}));

/** Where the shot bug's bits fly, in px from where it was. */
export const EYEBROW_ZAP_BITS = [
  { xPx: -6, yPx: -10 },
  { xPx: 9, yPx: -8 },
  { xPx: 11, yPx: 6 },
  { xPx: -4, yPx: 10 },
] as const;

/** Bits the trail rabbit leaves behind; each shows up just after the rabbit has passed its spot. */
const TRAIL = {
  digits: '0101101',
  /** Share of the run covered by bits; the rest is where the rabbit drops to its seat. */
  span: 0.85,
  /** Share of the run the rabbit needs to clear a bit. */
  lag: 0.1,
} as const;

export const EYEBROW_TRAIL_BITS = Array.from(TRAIL.digits, (digit, index) => {
  const at = ((index + 0.5) / TRAIL.digits.length) * TRAIL.span;

  return {
    digit,
    leftPct: at * 100,
    delayMs: Math.round((at + TRAIL.lag) * EYEBROW_RABBIT_TUNING.trailMs),
  };
});

/** Occasional dark-gray rabbits in the section rain. Ranges are [min, max]. */
export const RAIN_RABBIT_TUNING = {
  /** Wait between spawn attempts. */
  intervalMs: [2_500, 4_000],
  /** Most rabbits on screen at once. */
  maxEvents: 3,
  /** Most big outlines on screen at once. */
  maxOutlines: 1,
  alpha: 0.55,
  /** Share of the width on each side where rabbits may appear; the centre strip stays clear. */
  gutterRatio: 0.22,
  marginPx: 8,
  /** A tagged section must show at least this many px to host an event. */
  minVisiblePx: 200,
  /** `both` picks outline below this random draw. */
  outlineChance: 0.2,
  leftChance: 0.5,
  glyph: {
    fontPx: 14,
    /** Icon size as a multiple of the font size. */
    iconScale: 1.5,
    strokeWidth: 2,
    speedPxPerMs: 0.2,
    trail: 6,
    trailAlpha: 0.3,
    /** Gives up if the visitor scrolls up and the head never leaves the screen. */
    maxMs: 15_000,
  },
  outline: {
    grid: 18,
    fontPx: 14,
    /** Stroke width (in 24px icon units) used to decide which cells the outline covers. */
    strokeWidth: 3,
    /** Outline opacity, brighter than the glyph stream so the shape reads. */
    alpha: 0.85,
    inMs: 1400,
    holdMs: 1200,
    outMs: 1600,
    staggerMs: 80,
    staggerEvery: 7,
    driftRowsPerMs: 0.0006,
    rerollChance: 0.08,
  },
} as const;
