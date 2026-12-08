import { SCROLL_FADE } from './scrollFade.config';
import type { BulletSprite, GroupSlot, GroupZone } from '@/types/bulletTime.types';

export const BULLET_TIME = {
  /** After the last cluster: time for the last block to type (about 3s) and to be read before the clusters come back. */
  respawnDelayMs: 15000,
  /** Faster than the home terminal: the visitor is clicking through. */
  typing: {
    startDelayMs: 0,
    charDelayMs: 50,
    lineDelayMs: 167,
    outputDelayMs: 20,
    /** A password is typed slowly. */
    slowCharDelayMs: 107,
  },
  /** The intro is the first thing read: about twice as fast as `typing`. */
  introTyping: {
    startDelayMs: 0,
    charDelayMs: 26,
    lineDelayMs: 85,
    outputDelayMs: 30,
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

/** ScrollTrigger: starts as the section enters and runs a quarter screen past its top, so the decode takes its time. */
export const NEO_DECODE_SCROLL = { start: 'top bottom', end: 'top -25%' } as const;

/** The bullets fade in over this range, once Neo is mostly decoded; fully shown when the section reaches the top. */
export const BULLET_REVEAL = { start: 'top 35%', end: 'top top', scrub: 0.8 } as const;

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
export const BULLET_FADE = SCROLL_FADE;

/** While a block types, clicks are ignored (so the text isn't cut off) and the field dims, except during the intro. */
export const BULLET_LOCK = { dimmedOpacity: 0.45, transitionMs: 300 } as const;

/** A ghost "click here" on one cluster at a time, for the first two stops: one hint alone reads as "click once". */
export const TAP_HINT = {
  /** Index into GROUP_SLOTS: the center cluster at the top. */
  slotIndex: 6,
  /** Second hint: upper-middle right, or upper-middle left if that one is already stopped. */
  secondSlotIndexes: [4, 1],
} as const;
