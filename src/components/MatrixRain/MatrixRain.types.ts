import type { MATRIX_RAIN } from '@/config/matrixRain.config';
import type { Random } from '@/types/random.types';

export type RainDepth = keyof typeof MATRIX_RAIN.depths;

/** One falling stream of digits. `y` is measured in rows of this column's own font size, from the page top. */
export interface RainColumn {
  x: number;
  depth: RainDepth;
  fontSize: number;
  y: number;
  /** Page-space px below which a short column may restart (the home height). Unused when `long`. */
  bound: number;
  /** Runs the whole page: a repeating stream with a new head every `period` px, however tall the page. */
  long: boolean;
  /** Px between heads of a long column; 0 for short columns. */
  period: number;
  /** Seeds a long column's per-row glyphs, which are stateless so every repeat looks the same. */
  seed: number;
  /** How many times a long column has wrapped; streak ids subtract it so a streak keeps its id as it falls. */
  wraps: number;
  /** Strip of the width (px) a long column's streaks land in, each at its own random spot. 0 width when short. */
  laneFrom: number;
  laneWidth: number;
  /** Glyphs behind (and including) each head. */
  trail: number;
  /** A short column's glyphs, head first; glyph `i` sits `i` rows above the head. Empty when `long`. */
  glyphs: string[];
  /** Rows advanced per frame. */
  speed: number;
  /** Opacity of the whole column (0-1). */
  alpha: number;
}

export interface RainState {
  /** Drawn in order: far columns first so nearer ones paint on top. */
  columns: RainColumn[];
}

/** Page-space height (px) the short columns fall through. */
export interface RainBounds {
  /** Where the short columns restart. */
  home: number;
}

export interface LayoutColumn {
  x: number;
  depth: RainDepth;
}

export interface CreateRainOptions extends RainBounds {
  width: number;
  random?: Random;
}

export interface StepRainOptions {
  /** Chance per frame that a column past its bound restarts at the top. */
  resetChance: number;
  random?: Random;
}

export interface CanvasSize {
  width: number;
  height: number;
}
