import { HANDOFF } from '@/config/handoff.config';
import { BINARY } from '@/config/binary.config';
import { ROUTE } from '@/config/journey.config';
import { clamp } from '@/utils/math.utils';
import type { JourneyRoute, RoutePoint, RouteSegment } from '../route/route.types';
import { FACING } from './journeyScroll.consts';
import type { RabbitPose, RoutePosition, TitleBand } from './journeyScroll.types';

/** The route only goes down, so every y maps to exactly one spot on it. */
export function positionAtY(route: JourneyRoute, y: number): RoutePosition {
  const clampedY = clamp(y, route.start.y, route.end.y);
  const found = route.segments.findIndex((segment) => clampedY <= segment.to.y);
  const segmentIndex = found === -1 ? route.segments.length - 1 : found;
  const segment = route.segments[segmentIndex];
  if (!segment) {
    return { ...route.start, segmentIndex: 0, along: 0 };
  }
  const span = segment.to.y - segment.from.y;
  const ratio = span === 0 ? 1 : (clampedY - segment.from.y) / span;
  const x = segment.from.x + (segment.to.x - segment.from.x) * ratio;

  return { x, y: clampedY, segmentIndex, along: segment.length * ratio };
}

export function revealedDigits(segment: RouteSegment, along: number): number {
  const count = Math.floor((along - ROUTE.nodeGapPx) / BINARY.charPx);

  return clamp(count, 0, segment.digits);
}

/** Digits to show per segment: passed ones full, the current one up to the rabbit, later ones none. */
export function digitsAtY(route: JourneyRoute, y: number): number[] {
  const position = positionAtY(route, y);
  const done = y >= route.end.y;

  return route.segments.map((segment, index) => {
    if (done || index < position.segmentIndex) {
      return segment.digits;
    }
    if (index > position.segmentIndex) {
      return 0;
    }

    return revealedDigits(segment, position.along);
  });
}

/** Last station the rabbit has reached; `NO_STATION` (-1) before the first. */
export function activeStationAtY(route: JourneyRoute, y: number): number {
  const reached = route.points.filter((point) => point.y <= y);

  return reached.length - 1;
}

/** The rabbit has entered the exit fade zone: the ending text starts. */
export function reachedExit(route: JourneyRoute, y: number): boolean {
  return y >= route.end.y - ROUTE.exitFadePx;
}

/** 1 until `exitFadePx` before the end, then down to 0 at the end. */
function exitOpacity(route: JourneyRoute, y: number): number {
  return clamp((route.end.y - y) / ROUTE.exitFadePx, 0, 1);
}

function insideBand(y: number, band: TitleBand | null): boolean {
  return band !== null && y >= band.top && y <= band.bottom;
}

export function rabbitPose(route: JourneyRoute, y: number, band: TitleBand | null): RabbitPose {
  const position = positionAtY(route, y);
  const segment = route.segments[position.segmentIndex];
  const headsLeft = segment ? segment.to.x < segment.from.x : false;
  const facing = headsLeft ? FACING.left : FACING.right;
  const visible = y > 0 && !insideBand(position.y, band);
  const opacity = visible ? exitOpacity(route, y) : 0;

  return { x: position.x, y: position.y, facing, visible, opacity };
}

/** Index of the title letter right above the rabbit while it tunnels, or null outside the title. */
export function tunnelLetter(
  band: TitleBand,
  letterCount: number,
  pose: RabbitPose,
): number | null {
  if (!insideBand(pose.y, band) || band.width <= 0 || letterCount === 0) {
    return null;
  }
  const index = Math.floor(((pose.x - band.left) / band.width) * letterCount);

  return clamp(index, 0, letterCount - 1);
}

/** Scroll position that puts the station on the hand-off line. */
export function stationScrollTop(
  sceneTop: number,
  point: RoutePoint,
  viewportHeight: number,
): number {
  const top = sceneTop + point.y - viewportHeight * HANDOFF.lineRatio;

  return Math.ceil(top) + ROUTE.scrollNudgePx;
}
