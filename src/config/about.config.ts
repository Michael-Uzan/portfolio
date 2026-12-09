import { SCROLL_FADE } from './scrollFade.config';

/** The curtain over the text: clear before the words reach the middle of the screen. */
export const ABOUT_DECODE_SCROLL = { start: 'top bottom', end: 'top 5%' } as const;

/** About can be taller than a phone screen, so it fades by its bottom edge, not while it is being read. */
export const ABOUT_FADE = { ...SCROLL_FADE, start: 'bottom 60%', end: 'bottom 10%' } as const;

export const ABOUT_MOTION = {
  /** A block starts animating once it is this far up the screen... */
  arriveRootMargin: '0px 0px -10% 0px',
  /** ...and the section top has reached the top fifth, so the rain curtain no longer hides it. */
  settledRootMargin: '0px 0px -80% 0px',
  /** The 1px keeps a section that only touches the screen edge counted as gone. */
  leaveRootMargin: '-1px 0px',
  /** Slower than Journey's, so the decode can be watched. */
  decodeStepMs: 130,
  typeCharMs: 30,
  /** Delay between one card entering and the next, side by side (desktop). */
  cardStaggerMs: 450,
  /** Stacked on a phone, the last card is already on screen, so it must not wait long. */
  cardStaggerStackedMs: 100,
  countStepMs: 45,
} as const;
