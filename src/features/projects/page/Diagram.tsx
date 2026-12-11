import { useRef } from 'react';
import { useInView } from '@/hooks/useInView';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';
import type { Project } from '@/types/projects.types';
import { motionState } from '../projects.utils';
import { DiagramLink } from './DiagramLink';
import { DIAGRAM_STYLE, PAGE_HEADING } from './page.styles';
import { isSelfNode } from './page.utils';
import './diagram.css';

interface DiagramProps {
  project: Project;
}

/** The nodes in order, joined by flowing binary links: a row from tablet up, a column on phones. */
export const Diagram = ({ project }: DiagramProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const motion = motionState(usePrefersReducedMotion(), useInView(sectionRef));
  const { diagram } = project;
  if (!diagram) {
    return null;
  }
  const headingId = `${project.slug}-diagram`;

  return (
    <section ref={sectionRef} data-motion={motion} style={DIAGRAM_STYLE}>
      <h2 id={headingId} className={PAGE_HEADING}>
        {diagram.title}
      </h2>
      <ol
        aria-labelledby={headingId}
        className="mt-4 flex flex-col items-stretch rounded-2xl border border-matrix/15 bg-green-950/30 p-4 md:flex-row md:p-6"
      >
        {diagram.nodes.map((node, index) => {
          const self = isSelfNode(node.title, project.name);

          return (
            <li
              key={node.title}
              data-self={String(self)}
              className="flex flex-col items-center md:flex-1 md:flex-row"
            >
              {index > 0 ? <DiagramLink /> : null}
              <div
                className={cn(
                  'w-full rounded-xl border bg-black/80 p-4',
                  self
                    ? 'border-matrix shadow-[0_0_24px_rgb(74_222_128/0.35)]'
                    : 'border-matrix/45',
                )}
              >
                <div className="flex items-center gap-2 font-terminal text-2xl text-matrix">
                  <span aria-hidden="true">{node.icon}</span>
                  <h3>{node.title}</h3>
                </div>
                <p className="mt-1 text-sm leading-snug text-white/70">{node.text}</p>
                {node.never ? <p className="mt-1 text-xs text-red-300">{node.never}</p> : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
};
