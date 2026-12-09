import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { PROJECT_STATUS } from '@/consts/projects.consts';
import { CARD } from '@/config/projects.config';
import { cn } from '@/lib/utils';
import { projectPath } from '@/routes/routes.utils';
import type { Project } from '@/types/projects.types';
import { MediaFrame } from '../MediaFrame';
import { CARD_TEXT, FROM_HOME_STATE } from '../projects.consts';
import { ProjectChips } from '../ProjectChips';
import { ProjectMedia } from '../ProjectMedia';
import { ProjectStatus } from '../ProjectStatus';
import { CHIP, CHIP_TONE } from '../projects.styles';

interface ProjectCardProps {
  project: Project;
  /** The project name as a heading; the popover and the sheet each name their dialog with it. */
  heading: ReactNode;
}

/** Everything a skimmer needs: a look, the pitch, two wins, and where to go next. */
export const ProjectCard = ({ project, heading }: ProjectCardProps) => {
  const retired = project.status === PROJECT_STATUS.retired;

  return (
    <div className="flex flex-col gap-2">
      <MediaFrame label={project.card.mediaLabel}>
        <ProjectMedia
          project={project}
          image={project.card.image}
          compact
          imageClassName="aspect-[16/10] max-h-[26svh] w-full object-cover"
        />
      </MediaFrame>
      {heading}
      <ProjectChips project={project} />
      <ProjectStatus project={project} />
      <p className="text-sm text-neutral-100">{project.pitch}</p>
      <ul className="list-disc pl-4 text-xs text-neutral-300 marker:text-matrix">
        {project.proofPoints.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <ul className="flex flex-wrap gap-1">
        {project.stack.slice(0, CARD.maxStackChips).map((name) => (
          <li key={name} className={cn(CHIP, CHIP_TONE.stack)}>
            {name}
          </li>
        ))}
      </ul>
      {project.demoLogin ? (
        <p className="font-terminal text-sm text-neutral-300">
          {`${CARD_TEXT.demoLogin} ${project.demoLogin.user} / ${project.demoLogin.password}`}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Button asChild variant="outline" size="sm">
          <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
            {CARD_TEXT.code}
          </a>
        </Button>
        {project.liveUrl ? (
          <Button asChild variant="outline" size="sm">
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
              {CARD_TEXT.live}
            </a>
          </Button>
        ) : null}
        {retired ? (
          <Button variant="outline" size="sm" disabled>
            <s>{CARD_TEXT.live}</s>
          </Button>
        ) : null}
        <Button
          asChild
          size="sm"
          className="bg-matrix text-black hover:bg-matrix/80 dark:hover:bg-matrix/80"
        >
          <Link to={projectPath(project.slug)} state={FROM_HOME_STATE}>
            {CARD_TEXT.open}
          </Link>
        </Button>
      </div>
    </div>
  );
};
