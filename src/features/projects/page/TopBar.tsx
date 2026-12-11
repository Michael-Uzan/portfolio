import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { SECTION_IDS } from '@/consts/sections.consts';
import { projectPath, sectionLocation } from '@/routes/routes.utils';
import type { Project } from '@/types/projects.types';
import { PAGE_TEXT } from '../projects.consts';
import { PAGE_LINK_CLASS } from './page.styles';
import { neighbours } from './page.utils';
import { useBackToProjects } from './useBackToProjects';

interface TopBarProps {
  project: Project;
}

export const TopBar = ({ project }: TopBarProps) => {
  const handleBack = useBackToProjects();
  const { prev, next, index, total } = neighbours(project.slug);

  return (
    <nav className="flex items-center justify-between gap-2">
      <Button asChild variant="ghost" size="sm" className={PAGE_LINK_CLASS}>
        <Link to={sectionLocation(SECTION_IDS.projects)} onClick={handleBack}>
          {PAGE_TEXT.back}
        </Link>
      </Button>
      <div className="flex shrink-0 items-center font-terminal text-lg whitespace-nowrap text-white/60 md:text-xl">
        <Button asChild variant="ghost" size="sm" className={PAGE_LINK_CLASS}>
          <Link to={projectPath(prev.slug)} aria-label={`${PAGE_TEXT.prevLabel} ${prev.name}`}>
            {PAGE_TEXT.prev}
          </Link>
        </Button>
        <span>{`${PAGE_TEXT.program} ${String(index)} / ${String(total)}`}</span>
        <Button asChild variant="ghost" size="sm" className={PAGE_LINK_CLASS}>
          <Link to={projectPath(next.slug)} aria-label={`${PAGE_TEXT.nextLabel} ${next.name}`}>
            {PAGE_TEXT.next}
          </Link>
        </Button>
      </div>
    </nav>
  );
};
