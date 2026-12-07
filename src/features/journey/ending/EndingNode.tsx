import { LockKeyhole } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { JOURNEY_TEXT } from '@/consts/journey.consts';
import { cn } from '@/lib/utils';
import type { RoutePoint } from '../route/route.types';
import { LABEL_SIDE_CLASSES, NODE_AHEAD, NODE_REACHED } from '../station/station.styles';
import { StationLabel } from '../station/StationLabel';
import type { LabelSide } from '../station/station.types';
import { currentYear } from './ending.utils';

interface EndingNodeProps {
  /** The route's end point; the node centres on it. */
  point: RoutePoint;
  side: LabelSide;
  isReached: boolean;
  /** Decode the label when the rabbit arrives (motion on). */
  decode: boolean;
  onSelect: () => void;
}

/** The last stop: a locked node at the end of the route, labelled like a station: this year and a title that decodes on arrival. Not part of the station list. */
export const EndingNode = ({ point, side, isReached, decode, onSelect }: EndingNodeProps) => {
  const encrypted = decode && !isReached;
  const play = decode && isReached;

  return (
    <Button
      type="button"
      variant="ghost"
      size="none"
      onClick={onSelect}
      className={cn(
        'absolute flex h-auto gap-2 rounded-xl p-0 font-normal whitespace-normal hover:bg-transparent hover:text-inherit dark:hover:bg-transparent',
        'focus-visible:ring-matrix/60 focus-visible:outline-hidden',
        LABEL_SIDE_CLASSES[side],
        isReached ? 'opacity-100' : 'opacity-60',
      )}
      style={{ left: point.x, top: point.y }}
    >
      <span
        className={cn(
          'grid size-14 shrink-0 place-items-center rounded-full border border-dashed bg-black/70 transition-shadow duration-500 motion-reduce:transition-none',
          isReached ? NODE_REACHED : NODE_AHEAD,
        )}
      >
        <LockKeyhole aria-hidden="true" className="size-7 text-matrix" strokeWidth={1.25} />
      </span>
      <StationLabel
        year={String(currentYear())}
        title={JOURNEY_TEXT.whatsNextTitle}
        encrypted={encrypted}
        play={play}
      />
    </Button>
  );
};
