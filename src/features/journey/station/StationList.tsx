import { journey } from '@/content/journey';
import type { JourneyRoute } from '../route/route.types';
import { Station } from './Station';
import { labelSide } from './station.utils';

interface StationListProps {
  route: JourneyRoute;
  isDesktop: boolean;
  activeIndex: number;
  /** Motion on: stations decode and only reached ones are bright. */
  animate: boolean;
  onSelect: (index: number) => void;
}

export const StationList = ({
  route,
  isDesktop,
  activeIndex,
  animate,
  onSelect,
}: StationListProps) => {
  return (
    // Explicit role: Tailwind's list reset makes Safari/VoiceOver drop list semantics.
    // eslint-disable-next-line jsx-a11y/no-redundant-roles
    <ol role="list" aria-label="Career milestones">
      {journey.map((station, index) => {
        const point = route.points[index];
        if (!point) {
          return null;
        }

        return (
          <Station
            key={station.id}
            station={station}
            point={point}
            side={labelSide(point, route.width, isDesktop)}
            isActive={index === activeIndex}
            isReached={!animate || index <= activeIndex}
            decode={animate}
            onSelect={() => {
              onSelect(index);
            }}
          />
        );
      })}
    </ol>
  );
};
