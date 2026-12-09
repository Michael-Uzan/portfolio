import { ChevronDown, Keyboard, Sparkles } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { Button } from '@/components/ui/button';
import { PROJECT_ERA } from '@/consts/projects.consts';
import { cn } from '@/lib/utils';
import { projectPath, projectSlugOf } from '@/routes/routes.utils';
import { FOOTER_PROJECT_LIST, FOOTER_PROJECTS } from './footer.consts';
import { FOOTER_FOCUS_CLASS } from './footer.styles';

interface FooterProjectsProps {
  /** The row's own section link ("Projects"); it keeps scrolling to the section. */
  children: ReactNode;
}

/** The Projects row: on phones a chevron opens the project list; from md up the list is always open. */
export const FooterProjects = ({ children }: FooterProjectsProps) => {
  const [open, setOpen] = useState(false);
  const currentSlug = projectSlugOf(useLocation().pathname);

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        {children}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={FOOTER_PROJECTS.toggle}
          aria-expanded={open}
          aria-controls={FOOTER_PROJECTS.listId}
          onClick={() => {
            setOpen((wasOpen) => !wasOpen);
          }}
          className={cn(
            'text-matrix hover:bg-matrix/10 hover:text-matrix md:hidden dark:hover:bg-matrix/10',
            FOOTER_FOCUS_CLASS,
          )}
        >
          <ChevronDown
            aria-hidden="true"
            className={cn('size-6 transition-transform motion-reduce:transition-none', {
              'rotate-180': open,
            })}
          />
        </Button>
      </div>
      {/* Grid rows 0fr → 1fr animates the height; `invisible` keeps closed links out of the tab order. */}
      <div
        id={FOOTER_PROJECTS.listId}
        className={cn(
          'grid transition-[grid-template-rows,visibility] duration-300 motion-reduce:transition-none md:visible md:grid-rows-[1fr]',
          open ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]',
        )}
      >
        <ul className="min-h-0 space-y-1 overflow-hidden pl-4 md:mt-2 md:mb-1">
          {FOOTER_PROJECT_LIST.map((project, i) => (
            <li
              key={project.slug}
              className={cn({ 'pb-3 md:pb-0': i === FOOTER_PROJECT_LIST.length - 1 })}
            >
              <Link
                to={projectPath(project.slug)}
                aria-current={project.slug === currentSlug ? 'page' : undefined}
                className={cn(
                  'inline-flex items-baseline gap-2 py-1 text-lg text-white transition-colors hover:text-matrix aria-[current=page]:text-matrix md:py-0',
                  FOOTER_FOCUS_CLASS,
                )}
              >
                {project.era === PROJECT_ERA.ai ? (
                  <Sparkles
                    aria-hidden="true"
                    className="size-4 shrink-0 self-center text-matrix/60"
                  />
                ) : (
                  <Keyboard
                    aria-hidden="true"
                    className="size-4 shrink-0 self-center text-matrix/60"
                  />
                )}
                {project.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
};
