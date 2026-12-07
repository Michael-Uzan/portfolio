import { BINARY, ROUTE } from '@/config/journey.config';
import type { StationSlot } from '@/types/journey.types';
import { round } from '@/utils/math.utils';
import { HALF_TURN_DEG, STRAIGHT_DOWN_DEG, TEXT_ANCHOR } from './route.consts';
import type { RoutePoint, RouteSegment, SegmentTextLayout } from './route.types';

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / HALF_TURN_DEG;
}

function toDegrees(radians: number): number {
  return (radians * HALF_TURN_DEG) / Math.PI;
}

export function routeWidth(viewportWidth: number): number {
  return Math.max(0, Math.min(ROUTE.maxWidthPx, viewportWidth - ROUTE.gutterPx * 2));
}

/** Vertical gap that keeps a segment at least `minDropDeg` steep. */
export function dropFor(gapY: number, dx: number): number {
  const minDrop = Math.abs(dx) * Math.tan(toRadians(ROUTE.minDropDeg));

  return Math.max(gapY, minDrop);
}

export function placeStations(
  slots: readonly StationSlot[],
  width: number,
  start: RoutePoint,
): RoutePoint[] {
  const points: RoutePoint[] = [];
  let previous = start;
  for (const slot of slots) {
    const x = round(slot.xRatio * width, ROUTE.decimals);
    const y = round(previous.y + dropFor(slot.gapY, x - previous.x), ROUTE.decimals);
    previous = { x, y };
    points.push(previous);
  }

  return points;
}

export function segmentDigits(length: number): number {
  return Math.max(0, Math.floor((length - ROUTE.nodeGapPx * 2) / BINARY.charPx));
}

export function toSegment(from: RoutePoint, to: RoutePoint): RouteSegment {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);

  return {
    from,
    to,
    length: round(length, ROUTE.decimals),
    angleDeg: round(toDegrees(Math.atan2(dy, dx)), ROUTE.decimals),
    digits: segmentDigits(length),
  };
}

/** `1010…` with `count` digits. */
export function binaryDigits(count: number): string {
  return '10'.repeat(Math.ceil(count / 2)).slice(0, count);
}

/** Left-heading segments turn 180° and anchor at the end, so digits read left to right and still grow from `from`. */
export function segmentTextLayout(segment: RouteSegment): SegmentTextLayout {
  if (segment.angleDeg > STRAIGHT_DOWN_DEG) {
    return {
      rotateDeg: segment.angleDeg - HALF_TURN_DEG,
      anchor: TEXT_ANCHOR.end,
      dx: -ROUTE.nodeGapPx,
    };
  }

  return { rotateDeg: segment.angleDeg, anchor: TEXT_ANCHOR.start, dx: ROUTE.nodeGapPx };
}

/** Point `distance` px along the segment from `from`. */
export function pointAlong(segment: RouteSegment, distance: number): RoutePoint {
  const ratio = segment.length === 0 ? 0 : distance / segment.length;

  return {
    x: segment.from.x + (segment.to.x - segment.from.x) * ratio,
    y: segment.from.y + (segment.to.y - segment.from.y) * ratio,
  };
}

/** Where the dim dashed line starts: right after the revealed binary, or gone once it's all binary. */
export function dashStart(segment: RouteSegment, shown: number): RoutePoint {
  if (shown <= 0) {
    return segment.from;
  }
  if (shown >= segment.digits) {
    return segment.to;
  }

  return pointAlong(segment, ROUTE.nodeGapPx + shown * BINARY.charPx);
}
