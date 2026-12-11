import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { PROJECT_ERA } from '@/consts/projects.consts';
import { cn } from '@/lib/utils';
import { projectPath } from '@/routes/routes.utils';
import type { Project } from '@/types/projects.types';
import { PAGE_TEXT } from '../projects.consts';
import { neighbours } from './page.utils';

interface PrevNextProps {
  project: Project;
}

interface ProgramLinkProps {
  project: Project;
  label: string;
  reverse?: boolean;
}

const ProgramLink = ({ project, label, reverse = false }: ProgramLinkProps) => {
  const ai = project.era === PROJECT_ERA.ai;

  return (
    <Button
      asChild
      variant="ghost"
      size="none"
      className={cn(
        'flex flex-1 items-center justify-start gap-4 rounded-2xl border border-matrix/25 p-4 whitespace-normal hover:border-matrix hover:bg-matrix/5 dark:hover:bg-matrix/5',
        reverse ? 'flex-row-reverse text-right' : null,
      )}
    >
      <Link to={projectPath(project.slug)}>
        <img
          src={project.tile.image}
          alt=""
          loading="lazy"
          className={cn(
            'aspect-[16/10] w-20 shrink-0 rounded border object-cover',
            ai ? 'border-matrix' : 'border-neutral-600 grayscale',
          )}
        />
        <span className="flex flex-col">
          <span className="font-mono text-xs tracking-[0.2em] text-matrix/70">{label}</span>
          <span className="font-terminal text-2xl text-white">{project.name}</span>
        </span>
      </Link>
    </Button>
  );
};

/** The neighbouring programs, wrapping round the ends. */
export const PrevNext = ({ project }: PrevNextProps) => {
  const { prev, next } = neighbours(project.slug);

  return (
    <nav aria-label={PAGE_TEXT.more} className="flex flex-col gap-4 md:flex-row">
      <ProgramLink project={prev} label={PAGE_TEXT.prevCard} />
      <ProgramLink project={next} label={PAGE_TEXT.nextCard} reverse />
    </nav>
  );
};
