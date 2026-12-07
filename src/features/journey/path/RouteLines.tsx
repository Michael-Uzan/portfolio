import type { JourneyRoute } from '../route/route.types';
import { RouteSegmentLine } from './RouteSegmentLine';

interface RouteLinesProps {
  route: JourneyRoute;
  fullyVisited: boolean;
}

export const RouteLines = ({ route, fullyVisited }: RouteLinesProps) => {
  const viewBox = `0 0 ${route.width} ${route.height}`;

  return (
    <svg
      aria-hidden="true"
      data-route
      className="pointer-events-none absolute inset-0 overflow-visible"
      width={route.width}
      height={route.height}
      viewBox={viewBox}
      fill="none"
    >
      {route.segments.map((segment, index) => (
        <RouteSegmentLine key={index} segment={segment} visited={fullyVisited} />
      ))}
    </svg>
  );
};
