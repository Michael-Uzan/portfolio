import { useRef } from 'react';
import { CountUp } from '@/components/CountUp';
import { HIGHLIGHT_KIND } from '@/consts/projects.consts';
import { useInView } from '@/hooks/useInView';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';
import type { Project } from '@/types/projects.types';
import { PAGE_TEXT } from '../projects.consts';
import type { ProjectShot } from '../projects.types';
import { PAGE_PANEL } from './page.styles';
import { ShotTile } from './ShotTile';

interface HighlightsProps {
  project: Project;
  /** The screenshot the hero shows now. */
  shown: ProjectShot | null;
  onShow: (shot: ProjectShot) => void;
}

/** Four tiles: a number that counts up once in view, or a screenshot that a click shows in the hero. */
export const Highlights = ({ project, shown, onShow }: HighlightsProps) => {
  const listRef = useRef<HTMLUListElement>(null);
  const inView = useInView(listRef);
  const reducedMotion = usePrefersReducedMotion();
  const play = inView && !reducedMotion;

  return (
    <ul
      ref={listRef}
      aria-label={PAGE_TEXT.highlights}
      className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4"
    >
      {project.highlights.map((highlight) => (
        <li
          key={highlight.kind === HIGHLIGHT_KIND.stat ? highlight.label : highlight.caption}
          className={cn(PAGE_PANEL, 'p-4')}
        >
          {highlight.kind === HIGHLIGHT_KIND.stat ? (
            <>
              <p className="font-display text-4xl leading-none text-white md:text-5xl">
                <CountUp
                  target={highlight.value}
                  play={play}
                  prefix={highlight.prefix}
                  suffix={highlight.suffix}
                />
              </p>
              <p className="mt-2 text-sm leading-snug text-white/65">{highlight.label}</p>
            </>
          ) : (
            <ShotTile shot={highlight} selected={highlight === shown} onShow={onShow} />
          )}
        </li>
      ))}
    </ul>
  );
};
