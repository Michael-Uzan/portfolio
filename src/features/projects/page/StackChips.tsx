import type { Project } from '@/types/projects.types';
import { PAGE_TEXT } from '../projects.consts';
import { PAGE_HEADING } from './page.styles';

interface StackChipsProps {
  project: Project;
}

export const StackChips = ({ project }: StackChipsProps) => {
  const headingId = `${project.slug}-stack`;

  return (
    <section>
      <h2 id={headingId} className={PAGE_HEADING}>
        {PAGE_TEXT.stack}
      </h2>
      <ul aria-labelledby={headingId} className="mt-3 flex flex-wrap gap-2">
        {project.stack.map((name) => (
          <li
            key={name}
            className="rounded-lg border border-matrix/25 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-green-100"
          >
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
};
