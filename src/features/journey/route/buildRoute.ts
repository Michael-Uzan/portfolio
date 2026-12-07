import { ROUTE } from '@/config/journey.config';
import { round } from '@/utils/math.utils';
import type { BuildRouteOptions, JourneyRoute } from './route.types';
import { dropFor, placeStations, routeWidth, toSegment } from './route.utils';

/** Straight zigzag from the landing spot (top centre) through every station to the bottom-centre exit; the scene runs `endPadPx` past it so the ending node has room. */
export function buildRoute({ slots, viewportWidth }: BuildRouteOptions): JourneyRoute {
  const width = routeWidth(viewportWidth);
  const start = { x: round(width / 2, ROUTE.decimals), y: 0 };
  const points = placeStations(slots, width, start);
  const last = points.at(-1) ?? start;
  const endY = round(last.y + dropFor(ROUTE.endGapY, start.x - last.x), ROUTE.decimals);
  const end = { x: start.x, y: endY };
  const corners = [start, ...points];
  const segments = [...points, end].map((to, index) => toSegment(corners[index] ?? start, to));

  return { start, points, end, segments, width, height: end.y + ROUTE.endPadPx };
}
