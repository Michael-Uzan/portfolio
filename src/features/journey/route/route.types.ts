import type { StationSlot } from '@/types/journey.types';
import type { TEXT_ANCHOR } from './route.consts';

export interface RoutePoint {
  x: number;
  y: number;
}

export interface RouteSegment {
  from: RoutePoint;
  to: RoutePoint;
  length: number;
  /** 0 = right, 90 = straight down, 180 = left. Segments always go down. */
  angleDeg: number;
  /** Binary digits that fit between the two nodes. */
  digits: number;
}

/** Straight-line route: start (landing spot) → each station → end (bottom-centre exit). */
export interface JourneyRoute {
  start: RoutePoint;
  points: RoutePoint[];
  end: RoutePoint;
  /** `points.length + 1` segments: segment i ends at station i, the last one ends at `end`. */
  segments: RouteSegment[];
  width: number;
  height: number;
}

export interface BuildRouteOptions {
  slots: readonly StationSlot[];
  viewportWidth: number;
}

export type TextAnchor = (typeof TEXT_ANCHOR)[keyof typeof TEXT_ANCHOR];

/** How a segment's binary sits: turned so it never reads upside down, growing from the segment start. */
export interface SegmentTextLayout {
  rotateDeg: number;
  anchor: TextAnchor;
  dx: number;
}
