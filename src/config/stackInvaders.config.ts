import { SCROLL_FADE } from './scrollFade.config';
import type { StackCategory } from '@/types/stack.types';

/** Game tuning. Positions are % of the arena (x: 0 left → 100 right, y: 0 top → 100 bottom). */
export const STACK_INVADERS = {
  lanes: 6,
  /** Random sideways nudge per bug; must stay below half a lane gap so bugs in a row never touch. */
  laneJitterPct: 3,
  rowGapPct: 24,
  /** Bugs on screen before the game starts, and the lowest point of their row. */
  openingBugs: 3,
  openingRowYPct: 18,
  /** First row of the rest: just above the arena. */
  firstRowYPct: -6,
  rowJitterPct: 8,
  /** Fall speed in %/s; each later wave adds `waveSpeedStepPct`. */
  speedPct: [2.2, 3.6],
  waveSpeedStepPct: 0.5,
  hp: [1, 4],
  pointsPerHp: 100,
  /** Max score is 29 bugs x 4 hp x 100 = 11,600. */
  scoreDigits: 5,
  /** Tag rows reserved in the unlocked box, so the arena never shifts as tags arrive. */
  unlockedRows: { mobile: 2, desktop: 3 },
  /** Tag row height incl. border, gap between rows, box padding (rem). */
  unlockedRowRem: { row: 1.531, gap: 0.375, padding: 0.25 },
  ship: { xPct: 50, noseYPct: 88 },
  /** Where the edges of the green "shoot here" cone meet the side walls. A guide only. */
  shootZoneWallYPct: 55,
  /** A bug centre at or below this line has hit the ship. */
  shipLineYPct: 84,
  respawnYPct: -8,
  hullDamage: 34,
  /** Starting (and full) hull. */
  hullMax: 100,
  /** Laser speed in arena heights per second — much faster than any bug. */
  laserSpeed: 1.4,
  maxLasers: 16,
  /** A laser this far past the arena edge, in %, is dropped. */
  laserCullMarginPct: 5,
  fireRatePerS: 8,
  /** Aim is clamped to this many degrees either side of straight up, so a shot never goes down. */
  maxAimDeg: 75,
  /** Fingers are less precise than a mouse. */
  hitRadiusPx: { mouse: 16, touch: 22 },
  /** A slow frame or a tab switch never moves things more than this. */
  maxDtMs: 50,
  hull: { okAbove: 60, warnAbove: 30 },
  hitFlashMs: 200,
  /** Arena shake on a ship hit; keep in sync with `si-shake` in stackInvaders.css. */
  shakeMs: 300,
  /** Name pill flight from the dead bug to the list; the win screen waits for the last one. */
  flyMs: 600,
  /** The win screen shows this long after the engine says won: flyMs + a beat. */
  wonDelayMs: 700,
  /** Pill transition time; a bit under flyMs so it has landed when the name unlocks. */
  pillFlightMs: 550,
  burstMs: 900,
  burstStaggerMs: 60,
  burstColumns: 4,
  burstGlyphs: 4,
  streams: { perSide: 4, length: 40, durationS: [3, 7], delayS: [0, 6], opacity: [0.35, 0.75] },
  /** Brand colors, toned down so they sit inside the green/black page. */
  bugFilter: 'saturate(.55) brightness(.85) drop-shadow(0 0 3px var(--bug))',
} as const;

const { ship, shootZoneWallYPct } = STACK_INVADERS;

/** SVG points (arena %) of the cone: its two lower edges, and the area above them. */
export const SHOOT_ZONE_EDGE = `0,${shootZoneWallYPct} ${ship.xPct},${ship.noseYPct} 100,${shootZoneWallYPct}`;
export const SHOOT_ZONE_AREA = `0,0 100,0 100,${shootZoneWallYPct} ${ship.xPct},${ship.noseYPct} 0,${shootZoneWallYPct}`;

export const STACK_CATEGORY_COLORS: Record<StackCategory, string> = {
  languages: '#bef264',
  frontend: '#4ade80',
  backend: '#22d3ee',
  ai: '#a78bfa',
  workflow: '#e5e5e5',
};

/** Scroll-out fade into the seam below, matching Bullet Time's. */
export const STACK_FADE = SCROLL_FADE;
