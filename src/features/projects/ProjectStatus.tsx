import { PROJECT_STATUS } from '@/consts/projects.consts';
import { cn } from '@/lib/utils';
import type { Project } from '@/types/projects.types';
import { statusLine } from './projects.utils';

interface ProjectStatusProps {
  project: Project;
  className?: string;
}

/** A dot (red when retired) and where the project lives now. */
export const ProjectStatus = ({ project, className }: ProjectStatusProps) => {
  const retired = project.status === PROJECT_STATUS.retired;

  return (
    <p className={cn('flex items-center gap-1.5 text-xs text-neutral-300', className)}>
      <span
        aria-hidden="true"
        className={cn('size-1.5 rounded-full', retired ? 'bg-red-400' : 'bg-matrix')}
      />
      {statusLine(project)}
    </p>
  );
};
