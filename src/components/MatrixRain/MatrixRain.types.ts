import type { MATRIX_RAIN } from '@/config/matrixRain.config';
import type { Random } from '@/types/random.types';

export type RainDepth = keyof typeof MATRIX_RAIN.depths;

/** One falling stream of digits. `y` is measured in rows of this column's own font size, from the page top. */
export interface RainColumn {
  x: number;
  depth: RainDepth;
  fontSize: number;
  y: number;
  /** Page-space px below which the column may restart: the home height, or the page height if `long`. */
  bound: number;
  /** Keeps falling past the home section, down the whole page. */
  long: boolean;
  /** Glyphs of the stream, head first; glyph `i` sits `i` rows above the head. */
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

/** Page-space heights (px) the columns fall through. */
export interface RainBounds {
  /** Where the short columns restart. */
  home: number;
  /** Where the long columns restart. */
  page: number;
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
