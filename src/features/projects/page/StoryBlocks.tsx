import type { Project } from '@/types/projects.types';
import { PAGE_HEADING } from './page.styles';

interface StoryBlocksProps {
  project: Project;
}

/** The problem (when there is one), then what I built as a list of features. */
export const StoryBlocks = ({ project }: StoryBlocksProps) => {
  return (
    <div className="flex flex-col gap-8">
      {project.problem ? (
        <section>
          <h2 className={PAGE_HEADING}>{project.problem.title}</h2>
          <p className="mt-2 max-w-3xl leading-relaxed text-white/80">{project.problem.text}</p>
        </section>
      ) : null}
      <section>
        <h2 className={PAGE_HEADING}>{project.built.title}</h2>
        <ul className="mt-3 grid gap-x-7 gap-y-3 md:grid-cols-2">
          {project.built.features.map((feature, index) => (
            <li key={`${String(index)}-${feature.name}`} className="flex gap-2 leading-relaxed">
              <span aria-hidden="true" className="text-matrix">
                ▸
              </span>
              <p>
                <span className="font-semibold text-white">{feature.name}</span>
                <span className="text-white/80">{` · ${feature.text}`}</span>
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
