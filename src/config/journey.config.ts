import type { StationSlot } from '@/types/journey.types';
import { SCROLL_FADE } from './scrollFade.config';

/**
 * Hand-tuned, one slot per station in `src/content/journey.ts` (same order). A mix of long near-vertical drops,
 * wide shallow crossings and short steps, so no two segments share an angle.
 */
export const STATION_LAYOUT = [
  { xRatio: 0.3, gapY: 260 },
  { xRatio: 0.85, gapY: 180 },
  { xRatio: 0.7, gapY: 420 },
  { xRatio: 0.15, gapY: 240 },
  { xRatio: 0.25, gapY: 380 },
  { xRatio: 0.8, gapY: 200 },
  { xRatio: 0.55, gapY: 160 },
  { xRatio: 0.45, gapY: 340 },
] as const satisfies readonly StationSlot[];

export const ROUTE = {
  maxWidthPx: 720,
  /** Room kept on each side of the route (px). */
  gutterPx: 16,
  /** No segment is flatter than this (degrees from horizontal), so phones never get near-flat lines. */
  minDropDeg: 25,
  /** Last station → the bottom-centre exit. */
  endGapY: 320,
  /** The rabbit fades out over this much of the route before the exit, so it walks off the bottom edge. */
  exitFadePx: 96,
  /** Space under the route so the rabbit can reach the end at mid-screen while Journey is the last section. */
  tailSvh: 50,
  /** Lines and binary stop this far from a node's centre. */
  nodeGapPx: 34,
  decimals: 1,
  /** A station scroll lands this far past the station so it counts as reached (browsers round to whole px). */
  scrollNudgePx: 2,
  /** Scene height kept under the end point: the node radius (28) plus its year and one title line, like a station, so the label isn't clipped by the scene bottom. */
  endPadPx: 120,
} as const;

/** Visited segments: `1010…` in VT323. */
export const BINARY = {
  fontPx: 14,
  /** Fixed advance per digit; `textLength` enforces it even with the fallback font. */
  charPx: 7,
  glow: 'drop-shadow(0 0 4px rgb(74 222 128 / 0.6))',
} as const;

/** Unvisited segments: dot, gap, dash, gap. */
export const ROUTE_DASH = '2 6 8 6';

export const DECODE = {
  /** Each tick settles one more character. */
  stepMs: 45,
  /** Title letters scrambled on each side of the rabbit while it tunnels under the title. */
  tunnelRadius: 2,
  /** Katakana glyphs on a station the rabbit hasn't reached. */
  encryptedLength: 10,
} as const;

export const TYPING = {
  charMs: 19,
} as const;

/** Active station's terminal card. Docks at the bottom when there's no room beside the node. */
export const STATION_CARD = {
  widthPx: 300,
  /** Gap between the node centre and the card: half the w-44 station label (88) plus 16 so the card clears it. */
  offsetPx: 104,
} as const;

/**
 * Starts once the section's bottom passes mid-screen. While Journey is the last section that never happens, so
 * the route stays sharp; once a section follows, it fades into it like the others.
 */
export const JOURNEY_FADE = { ...SCROLL_FADE, start: 'bottom 50%', end: 'bottom top' } as const;
