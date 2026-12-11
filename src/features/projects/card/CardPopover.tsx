import { useId, useRef } from 'react';
import { CARD } from '@/config/projects.config';
import { CARD_SIDE } from '@/consts/projects.consts';
import { cn } from '@/lib/utils';
import type { Box, Project, Size } from '@/types/projects.types';
import { cardSide } from '../constellation/layout.utils';
import { DATA_ATTR } from '../projects.consts';
import { CARD_GLASS, CARD_HEADING } from './card.styles';
import { ProjectCard } from './ProjectCard';
import { useCardTop } from './useCardTop';

interface CardPopoverProps {
  project: Project;
  tile: Box;
  strip: Size;
  onHold: () => void;
  onRelease: () => void;
}

/** The card beside its tile, on the side with room. Stays open while the pointer or focus is on it. */
export const CardPopover = ({ project, tile, strip, onHold, onRelease }: CardPopoverProps) => {
  const headingId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const side = cardSide(tile, strip, CARD.widthPx);
  const left =
    side === CARD_SIDE.right
      ? tile.left + tile.width + CARD.gapPx
      : tile.left - CARD.gapPx - CARD.widthPx;
  useCardTop(ref, tile.top + tile.height / 2, strip.height);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-labelledby={headingId}
      {...{ [DATA_ATTR.card]: project.slug }}
      className={cn('absolute z-10', CARD_GLASS)}
      style={{ left, width: CARD.widthPx }}
      onPointerEnter={onHold}
      onPointerLeave={onRelease}
      onFocus={onHold}
      onBlur={onRelease}
    >
      <ProjectCard
        project={project}
        heading={
          <h3 id={headingId} className={CARD_HEADING}>
            {project.name}
          </h3>
        }
      />
    </div>
  );
};
