import { Rabbit } from 'lucide-react';
import type { Ref } from 'react';
import type { RoutePoint } from '../route/route.types';
import { restingRabbitStyle, ROUTE_RABBIT_STYLE } from './route.styles';

interface RouteRabbitProps {
  rabbitRef: Ref<HTMLDivElement>;
  /** Reduced motion: sits still here. Otherwise hidden until the scroll frame moves it. */
  restAt: RoutePoint | null;
}

// The scroll frame writes opacity/transform imperatively: keep this style value-stable across
// re-renders (only the route or reduced motion may change it).
/** z-30 like the seam rabbit, so it walks above the section veil. */
export const RouteRabbit = ({ rabbitRef, restAt }: RouteRabbitProps) => {
  const style = restAt ? restingRabbitStyle(restAt) : ROUTE_RABBIT_STYLE;

  return (
    <div
      ref={rabbitRef}
      aria-hidden="true"
      data-route-rabbit
      className="pointer-events-none absolute top-0 left-0 z-30 will-change-transform"
      style={style}
    >
      <Rabbit className="size-full" />
    </div>
  );
};
