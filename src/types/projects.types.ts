import type { z } from 'zod';
import type { CARD_SIDE, CONSTELLATION_LAYOUT } from '@/consts/projects.consts';
import type {
  projectDiagramSchema,
  projectHighlightSchema,
  projectSchema,
} from '@/content/projects.schemas';

export type Project = z.infer<typeof projectSchema>;
export type ProjectHighlight = z.infer<typeof projectHighlightSchema>;
export type ProjectDiagram = z.infer<typeof projectDiagramSchema>;

export type ConstellationLayout = (typeof CONSTELLATION_LAYOUT)[keyof typeof CONSTELLATION_LAYOUT];

export type CardSide = (typeof CARD_SIDE)[keyof typeof CARD_SIDE];

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

/** A rectangle in strip pixels: top-left corner plus size. */
export interface Box extends Size {
  left: number;
  top: number;
}

/** Where a tile sits: centre as a percent of the strip, plus its tilt. */
export interface ProjectSpot {
  xPct: number;
  yPct: number;
  tiltDeg: number;
}
