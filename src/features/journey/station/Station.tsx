import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { JourneyStation } from '@/types/journey.types';
import type { RoutePoint } from '../route/route.types';
import { LABEL_SIDE_CLASSES, NODE_AHEAD, NODE_REACHED } from './station.styles';
import type { LabelSide } from './station.types';
import { StationLabel } from './StationLabel';
import { STATION_ICONS } from './stationIcons';

interface StationProps {
  station: JourneyStation;
  point: RoutePoint;
  side: LabelSide;
  isActive: boolean;
  isReached: boolean;
  /** Decode the label when the rabbit reaches it (motion on). */
  decode: boolean;
  onSelect: () => void;
}

export const Station = ({
  station,
  point,
  side,
  isActive,
  isReached,
  decode,
  onSelect,
}: StationProps) => {
  const Icon = STATION_ICONS[station.kind];
  const play = decode && isActive;
  const encrypted = decode && !isReached;

  return (
    <li className="absolute" style={{ left: point.x, top: point.y }}>
      <Button
        type="button"
        variant="ghost"
        size="none"
        onClick={onSelect}
        aria-current={isActive ? 'step' : undefined}
        className={cn(
          'flex h-auto gap-2 rounded-xl p-0 font-normal whitespace-normal hover:bg-transparent hover:text-inherit dark:hover:bg-transparent',
          'focus-visible:ring-matrix/60 focus-visible:outline-hidden',
          LABEL_SIDE_CLASSES[side],
          isReached ? 'opacity-100' : 'opacity-60',
        )}
      >
        <span
          className={cn(
            'grid size-14 shrink-0 place-items-center rounded-full border bg-black/70 transition-[box-shadow,transform] duration-500 motion-reduce:transition-none',
            isReached ? NODE_REACHED : NODE_AHEAD,
            isActive ? 'scale-110 motion-reduce:scale-100' : null,
          )}
        >
          <Icon aria-hidden="true" className="size-7 text-matrix" strokeWidth={1.25} />
        </span>
        <StationLabel
          year={String(station.year)}
          title={station.title}
          org={station.org}
          encrypted={encrypted}
          play={play}
        />
      </Button>
    </li>
  );
};
