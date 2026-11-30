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
export const NEO_IMAGE = { width: 3456, height: 2593 } as const;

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
  { zone: 'center', xPct: 44, yPct: 9 },
  { zone: 'center', xPct: 58, yPct: 47 },
];
