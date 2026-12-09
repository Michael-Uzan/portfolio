import type { RefObject } from 'react';

export interface DecodeScroll {
  /** ScrollTrigger positions of the section: where the curtain starts opening and where it is clear. */
  start: string;
  end: string;
}

/** Time-driven instead: clears over `durationS` after `delayS`, from mount (a page load-in). */
export interface DecodeTime {
  durationS: number;
  delayS?: number;
}

export type DecodeTiming = DecodeScroll | DecodeTime;

export type RainDecodeOptions = DecodeTiming & {
  canvasRef: RefObject<HTMLCanvasElement | null>;
};

/** One column of the decode cover. `delay` and `span` are fractions of scroll progress. */
export interface DecodeColumn {
  x: number;
  delay: number;
  span: number;
  /** Trail length in glyphs. */
  trailRows: number;
  /** How far the rain head runs ahead of the curtain edge, in px. */
  leadPx: number;
  glyphs: string[];
}

/** Where one decode column sits at a moment, in px from the section top. */
export interface DecodePositions {
  /** The rain head. */
  headY: number;
  /** Where the curtain turns solid black. */
  edgeY: number;
  /** Where the curtain's soft edge starts; the page is fully shown above it. */
  fadeTop: number;
}
