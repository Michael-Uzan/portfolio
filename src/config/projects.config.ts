import { SCROLL_FADE } from '@/config/scrollFade.config';
import type { ConstellationLayout, ProjectSpot } from '@/types/projects.types';

/** Tiles are placed in percent inside this strip, so they stay near the hub on wide screens. */
export const PROJECTS_STRIP = {
  maxWidthPx: 1100,
  /** Space the page keeps on both sides of the strip. */
  pagePaddingPx: 32,
  /** Strip height ÷ width. */
  phoneAspect: 1.85,
  desktopAspect: 0.64,
  /** Desktop: the strip is never taller than this share of the screen height. */
  maxHeightShare: 0.9,
  /**
   * Phones: screen height kept for the heading and intro above the strip, so the whole section fits from
   * its top. A short phone gets a shorter strip and smaller tiles.
   */
  phoneHeadPx: 160,
  /** Width the pixel sizes below are drawn for; a narrower strip scales them down. */
  refWidthPx: { phone: 358, desktop: 1100 } satisfies Record<ConstellationLayout, number>,
} as const;

/** Tile width (px) at the reference strip width, by project kind. */
export const TILE_WIDTH = {
  phone: { big: 118, ai: 96, hand: 88 },
  desktop: { big: 160, ai: 130, hand: 108 },
} as const satisfies Record<ConstellationLayout, Record<string, number>>;

/** Tile height ÷ width, counting the frame and the caption. */
export const TILE_HEIGHT_RATIO = 1.06;

/** Tile text sizes as a share of the tile width. */
export const TILE_TEXT = {
  nameRatio: 0.1,
  captionRatio: 0.085,
  /** "SIGNAL LOST" over a retired tile's photo: small, so it reads as a status, not a button. */
  signalRatio: 0.11,
  paddingRatio: 0.03,
} as const;

/** Hub diameter and its text sizes as a share of that diameter; the ring's glyphs sit `ringRadiusRatio` out. */
export const HUB = {
  desktopPx: 220,
  phonePx: 144,
  ringSpinS: 60,
  ringRadiusRatio: 0.46,
  countRatio: 0.34,
  labelRatio: 0.085,
  legendRatio: 0.065,
} as const;

/** `decimals`: precision of the path coordinates. */
export const SPOKE = {
  bend: 0.18,
  flowS: 4,
  hotFlowS: 1.5,
  decimals: 1,
  lengthFactor: 1.08,
  /** How far the glyphs slide per flow cycle (a multiple of one `10` pair). */
  flowShiftPx: 28,
  /** Space between a spoke's end and the hub ring's glyphs. */
  hubGapPx: 4,
  /** A shorter spoke is not drawn. */
  minLengthPx: 36,
} as const;

export const FULL_PCT = 100;

export const FOCUS = { scale: 1.12, dimOpacity: 0.3 } as const;

/** `closeDelayMs`: grace to cross from a tile to its card. */
export const CARD = {
  widthPx: 300,
  gapPx: 16,
  closeDelayMs: 160,
  maxStackChips: 4,
} as const;

/** Fine pointer that can hover: hover or focus opens the card. Otherwise a tap does. */
export const HOVER_QUERY = '(hover: hover) and (pointer: fine)';

/** Can be taller than the screen (heading + intro + strip), so it fades by its bottom edge. */
export const PROJECTS_FADE = { ...SCROLL_FADE, start: 'bottom 60%', end: 'bottom 10%' } as const;

/** Two AI tiles flank the hub; hand-typed and the third AI tile fill the rows around it. */
export const PROJECT_SPOTS = {
  phone: {
    'duck-shop': { xPct: 26, yPct: 8.5, tiltDeg: -3 },
    'trello-clone': { xPct: 74, yPct: 8.5, tiltDeg: 2 },
    'lazy-apply': { xPct: 27, yPct: 28, tiltDeg: 2 },
    hlid: { xPct: 73, yPct: 28, tiltDeg: -2 },
    portfolio: { xPct: 27, yPct: 72, tiltDeg: -2 },
    pokedex: { xPct: 73, yPct: 72, tiltDeg: 3 },
    'memory-game': { xPct: 26, yPct: 91.5, tiltDeg: 2 },
    'aws-todo': { xPct: 74, yPct: 91.5, tiltDeg: -3 },
  },
  desktop: {
    'duck-shop': { xPct: 14, yPct: 16, tiltDeg: -3 },
    'trello-clone': { xPct: 50, yPct: 14, tiltDeg: 2 },
    'memory-game': { xPct: 86, yPct: 16, tiltDeg: -2 },
    hlid: { xPct: 27, yPct: 50, tiltDeg: 2 },
    'lazy-apply': { xPct: 73, yPct: 50, tiltDeg: -2 },
    'aws-todo': { xPct: 14, yPct: 84, tiltDeg: 3 },
    pokedex: { xPct: 50, yPct: 86, tiltDeg: -2 },
    portfolio: { xPct: 86, yPct: 84, tiltDeg: 2 },
  },
} as const satisfies Record<ConstellationLayout, Record<string, ProjectSpot>>;

/** "How it works": binary links between the nodes. */
export const DIAGRAM = {
  /** Digits in one link; doubled so the flow loops without a seam. Even, so `10` pairs line up. */
  linkDigits: 12,
  flowS: 3,
} as const;

/** hlid's terminal replay: the command is typed, its output lines appear whole. */
export const REPLAY = {
  startDelayMs: 400,
  charDelayMs: 45,
  lineDelayMs: 500,
  outputDelayMs: 650,
  /** The card shows only the start of the run. */
  compactLines: 5,
} as const;

/** Project page load-in: `LOADING <slug>.exe ▮▮▮▯` fills, then rain decodes the page. */
export const PAGE_LOAD = {
  barS: 0.448,
  blocks: 8,
  decodeS: 0.672,
} as const;
