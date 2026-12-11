import type { Project } from '@/types/projects.types';
import { PAGE_TEXT } from './projects.consts';
import { TerminalReplay } from './replay/TerminalReplay';

interface ProjectMediaProps {
  project: Project;
  image: string;
  /** The card's short version: a smaller image, the start of the replay. */
  compact?: boolean;
  imageClassName?: string;
}

/** A project's main media inside a `MediaFrame`: its terminal replay when it has one, else the image. */
export const ProjectMedia = ({
  project,
  image,
  compact = false,
  imageClassName,
}: ProjectMediaProps) => {
  if (project.replay) {
    return (
      <TerminalReplay
        lines={project.replay}
        label={`${project.name} · ${PAGE_TEXT.replay}`}
        compact={compact}
      />
    );
  }

  return (
    <img src={image} alt="" loading={compact ? 'lazy' : undefined} className={imageClassName} />
  );
};
