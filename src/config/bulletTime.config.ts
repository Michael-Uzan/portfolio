import type { BulletSprite, GroupSlot, GroupZone } from '@/types/bulletTime.types';

export const BULLET_TIME = {
  /** After the last cluster: time for the last block to type (about 4s) and to be read before the clusters come back. */
  respawnDelayMs: 15000,
  /** Faster than the home terminal: the visitor is clicking through. */
  typing: {
    startDelayMs: 0,
    charDelayMs: 75,
    lineDelayMs: 250,
    outputDelayMs: 30,
    /** A password is typed slowly. */
    slowCharDelayMs: 160,
  },
  /** Fraction of the drift cycle a bullet starts at, so none move in sync. */
  maxStartProgress: 0.9,
  pulseScale: 1.35,
  drift: {
    ease: 'sine.inOut',
    /** x and y use different periods, so the path never repeats exactly. */
    yPeriodRatio: 1.37,
    /** A dot's size pulse runs faster than its sway. */
    pulsePeriodRatio: 0.6,
  },
} as const;

/** Terminal box capacity on a phone: rows, and characters per row before a line wraps. The content test enforces it. */
export const BULLET_TERMINAL = { prompt: '$ ', maxLines: 8, maxLineChars: 32 } as const;

/** Intrinsic size of the Neo background, reserved up front so the page never shifts. */
export const NEO_IMAGE = {
  width: 3456,
  height: 2593,
  /** Share of the image height that fades to black at the top and at the bottom, so no section has a hard edge. */
  fadePct: 22,
} as const;

/** Fades the Neo photo into black at both ends. */
export const NEO_FADE_MASK = `linear-gradient(to bottom, transparent, black ${NEO_IMAGE.fadePct}%, black ${100 - NEO_IMAGE.fadePct}%, transparent)`;

/**
 * Scroll-driven "decode": rain falls through black, and a soft curtain over Neo pulls down behind it.
 * `delay` and `span` are fractions of scroll progress; max delay + max span is 1, so every column is clear at the end.
 */
export const NEO_DECODE = {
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
  /** How far each rain head runs ahead of its curtain edge (px), so Neo only shows where rain has passed. */
  leadPx: [60, 240],
  /** Trails fade in over this many px below the section top, so they never form a line there. */
  topFadePx: 160,
  coverColor: '#000000',
  /** ScrollTrigger: starts as the section enters and runs a quarter screen past its top, so the decode takes its time. */
  start: 'top bottom',
  end: 'top -25%',
  scrub: 0.8,
  /** The bullets fade in over this range, once Neo is mostly decoded; fully shown when the section reaches the top. */
  bulletsStart: 'top 35%',
  bulletsEnd: 'top top',
  seed: 1999,
} as const;

/** Group size and the look of the dots inside. Ranges are [min, max]. */
export const BULLET_GROUP = {
  dotsPerGroup: 8,
  /** Fixed seed: the same layout on every load, so it can be tested and tuned. */
  layoutSeed: 2024,
  /** Bullets each zone draws from; the side-view one is listed twice, so about half the dots are side-view. */
  zoneSprites: {
    left: ['left', 'left', 'centerA', 'centerB'],
    right: ['right', 'right', 'centerA', 'centerB'],
    center: ['centerA', 'centerB'],
  } satisfies Record<GroupZone, readonly BulletSprite[]>,
  /** Diameter follows the screen (20% of the width or 17% of the height, whichever is smaller), within these bounds. */
  diameter: { minPx: 72, maxPx: 130, widthRatio: 0.2, heightRatio: 0.17 },
  /** Group positions are percentages of this strip, centered, so they stay near Neo on wide screens. */
  fieldMaxWidthPx: 1200,
  /** The section is never shorter than this (`min-h-[34rem]` on the section). */
  sectionMinHeightPx: 544,
  driftPx: [10, 16],
  driftDurationS: [14, 24],
  /** Dot offsets are a fraction of the group radius, so they stay inside the circle. */
  dot: {
    /** Side-view bullets (left/right) stay small; head-on center bullets are bigger and vary more. */
    sideSizePx: [10, 19],
    centerSizePx: [12, 36],
    offset: [0.15, 0.62],
    swayPx: [7, 14],
    durationS: [5, 12],
    pulseChance: 0.35,
  },
} as const;

/** The group size as CSS; the same rule as `groupDiameterPx`. */
export const GROUP_DIAMETER_CSS = `clamp(${BULLET_GROUP.diameter.minPx}px, min(${BULLET_GROUP.diameter.widthRatio * 100}vw, ${BULLET_GROUP.diameter.heightRatio * 100}svh), ${BULLET_GROUP.diameter.maxPx}px)`;

/**
 * One group per terminal block: 3 left, 3 right, 2 in the middle (left/right groups mix side-view and center bullets; center groups are all center). Hand-placed and staggered so it
 * doesn't read as a grid; y stays low enough to clear the terminal on a phone.
 * The spacing test fails if any two groups could touch.
 */
export const GROUP_SLOTS: readonly GroupSlot[] = [
  { zone: 'left', xPct: 12, yPct: 13 },
  { zone: 'left', xPct: 22, yPct: 31 },
  { zone: 'left', xPct: 9, yPct: 47 },
  { zone: 'right', xPct: 89, yPct: 8 },
  { zone: 'right', xPct: 78, yPct: 27 },
  { zone: 'right', xPct: 91, yPct: 46 },
  { zone: 'center', xPct: 44, yPct: 16 },
  { zone: 'center', xPct: 58, yPct: 47 },
];

/** Leaving the section: Neo blurs into black, like Home, so Stack Invaders starts from black. */
export const BULLET_FADE = {
  start: 'top top',
  end: '80% top',
  scrub: true,
  maxBlurPx: 8,
} as const;

/** While a block types, clicks are ignored (so the text isn't cut off) and the field dims, except during the intro. */
export const BULLET_LOCK = { dimmedOpacity: 0.45, transitionMs: 300 } as const;

/** A ghost "click here" on one center cluster, until the first bullet is stopped. */
export const TAP_HINT = {
  /** Index into GROUP_SLOTS: the center cluster at the top. */
  slotIndex: 6,
  idleDelayMs: 1500,
  fadeInMs: 600,
  iconSizePx: 28,
} as const;
