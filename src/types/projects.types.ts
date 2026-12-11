import type { z } from 'zod';
import type { CARD_SIDE, CONSTELLATION_LAYOUT, DETAIL_KIND } from '@/consts/projects.consts';
import type {
  projectDetailSchema,
  projectDiagramSchema,
  projectFeatureSchema,
  projectHighlightSchema,
  projectSchema,
} from '@/content/projects.schemas';

export type Project = z.infer<typeof projectSchema>;
export type ProjectHighlight = z.infer<typeof projectHighlightSchema>;
export type ProjectDiagram = z.infer<typeof projectDiagramSchema>;
export type ProjectFeature = z.infer<typeof projectFeatureSchema>;
export type ProjectDetail = z.infer<typeof projectDetailSchema>;
export type DetailKind = (typeof DETAIL_KIND)[keyof typeof DETAIL_KIND];
export type ProjectDetailOf<K extends DetailKind> = Extract<ProjectDetail, { kind: K }>;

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
