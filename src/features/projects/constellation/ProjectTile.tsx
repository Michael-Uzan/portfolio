import { Button } from '@/components/ui/button';
import { PROJECT_ERA, PROJECT_STATUS } from '@/consts/projects.consts';
import { cn } from '@/lib/utils';
import type { Box, Project } from '@/types/projects.types';
import { preloadCardSheet } from '../card/LazyCardSheet';
import { DATA_ATTR, ERA_TAG, FOCUS_VIA, MOTION_CLASS, SIGNAL_LOST } from '../projects.consts';
import type { FocusVia } from '../projects.types';
import { tileStyle, tileTextStyle } from '../projects.styles';

interface ProjectTileProps {
  project: Project;
  box: Box;
  tiltDeg: number;
  focused: boolean;
  dimmed: boolean;
  /** Retired tiles flicker while motion is on. */
  flicker: boolean;
  onOpen: (slug: string, via: FocusVia) => void;
  /** A click on a tile whose card is already open goes to the project page. */
  onEnter: (slug: string) => void;
  onRelease: () => void;
}

/** A framed "screen": photo, name, then year and era under it. */
export const ProjectTile = ({
  project,
  box,
  tiltDeg,
  focused,
  dimmed,
  flicker,
  onOpen,
  onEnter,
  onRelease,
}: ProjectTileProps) => {
  const text = tileTextStyle(box.width);
  const ai = project.era === PROJECT_ERA.ai;
  const retired = project.status === PROJECT_STATUS.retired;

  return (
    <Button
      variant="ghost"
      size="none"
      aria-haspopup="dialog"
      aria-expanded={focused}
      className="absolute flex-col items-stretch justify-start gap-0 rounded-sm p-0 font-normal whitespace-normal transition-[transform,opacity] duration-300 motion-reduce:transition-none hover:bg-transparent dark:hover:bg-transparent"
      style={{ ...tileStyle(box, tiltDeg, focused, dimmed), rowGap: text.pad }}
      {...{ [DATA_ATTR.tile]: project.slug }}
      onClick={() => {
        if (focused) {
          onEnter(project.slug);
        } else {
          onOpen(project.slug, FOCUS_VIA.click);
        }
      }}
      // Fetches code only; the card still opens on click.
      onPointerDown={preloadCardSheet}
      onPointerEnter={() => {
        onOpen(project.slug, FOCUS_VIA.hover);
      }}
      onPointerLeave={onRelease}
      onFocus={() => {
        onOpen(project.slug, FOCUS_VIA.focus);
      }}
      onBlur={onRelease}
    >
      <span
        className={cn(
          'relative block shrink-0 overflow-hidden rounded-sm border bg-black/70',
          ai ? 'border-matrix/70 shadow-[0_0_18px_rgb(74_222_128/0.35)]' : 'border-neutral-500/50',
          retired ? 'border-dashed' : null,
        )}
        style={{ padding: text.pad }}
      >
        <span className="relative block">
          <img
            src={project.tile.image}
            alt=""
            loading="lazy"
            className={cn(
              'aspect-[16/10] w-full rounded-[2px] object-cover',
              ai ? null : 'saturate-[.3]',
            )}
          />
          {retired ? (
            <span
              aria-hidden="true"
              className={cn(
                'absolute inset-0 flex items-center justify-center bg-[repeating-linear-gradient(0deg,rgb(0_0_0/0.55)_0_2px,transparent_2px_4px)] font-terminal leading-none tracking-[0.2em] text-red-400/55',
                flicker ? MOTION_CLASS.signalLost : null,
              )}
              style={text.signal}
            >
              {SIGNAL_LOST}
            </span>
          ) : null}
        </span>
        <span
          className="block font-display leading-tight tracking-wide text-white uppercase"
          style={{ ...text.name, marginTop: text.pad }}
        >
          {project.name}
        </span>
      </span>
      <span
        className={cn(
          'text-center font-terminal leading-none',
          ai ? 'text-matrix' : 'text-neutral-400',
        )}
        style={text.caption}
      >
        {`${project.year} · ${ERA_TAG[project.era]}`}
      </span>
    </Button>
  );
};
