import type { Project } from '@/types/projects.types';
import { PAGE_HEADING } from './page.styles';

interface StoryBlocksProps {
  project: Project;
}

/** The problem (when there is one) beside what I built. */
export const StoryBlocks = ({ project }: StoryBlocksProps) => {
  return (
    <div className="grid gap-8 md:grid-cols-2 md:gap-7">
      {project.problem ? (
        <section>
          <h2 className={PAGE_HEADING}>{project.problem.title}</h2>
          <p className="mt-2 leading-relaxed text-white/80">{project.problem.text}</p>
        </section>
      ) : null}
      <section>
        <h2 className={PAGE_HEADING}>{project.built.title}</h2>
        <ul className="mt-2 space-y-2">
          {project.built.bullets.map((bullet) => (
            <li key={bullet} className="flex gap-2 leading-relaxed text-white/80">
              <span aria-hidden="true" className="text-matrix">
                ▸
              </span>
              {bullet}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
