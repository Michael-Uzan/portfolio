import { Keyboard } from 'lucide-react';
import { ERA_PANEL_KIND } from '@/consts/projects.consts';
import type { Project } from '@/types/projects.types';
import { ERA_PANEL_TEXT } from '../projects.consts';
import { typedByHandLine } from '../projects.utils';
import { TaughtList } from './TaughtList';

interface EraPanelProps {
  project: Project;
}

/** "How AI helped" plus what it taught me for AI projects; only the lessons for those typed by hand. */
export const EraPanel = ({ project }: EraPanelProps) => {
  const panel = project.eraPanel;
  const text = panel.kind === ERA_PANEL_KIND.ai ? ERA_PANEL_TEXT.ai : ERA_PANEL_TEXT.hand;

  return (
    <section className="grid gap-4 rounded-2xl border border-matrix bg-gradient-to-br from-matrix/12 to-black/20 p-5 md:grid-cols-[auto_1fr] md:gap-5 md:p-6">
      <span
        aria-hidden="true"
        className="font-terminal text-5xl leading-none text-matrix text-glow"
      >
        {panel.kind === ERA_PANEL_KIND.ai ? (
          ERA_PANEL_TEXT.ai.mark
        ) : (
          <Keyboard
            strokeWidth={1.5}
            className="size-12 text-white drop-shadow-[0_0_10px_var(--color-matrix)]"
          />
        )}
      </span>
      <div>
        <p className="font-mono text-xs tracking-[0.25em] text-matrix/70">{text.eyebrow}</p>
        <h2 className="mt-1 font-terminal text-2xl tracking-wider text-matrix">{text.title}</h2>
        {panel.kind === ERA_PANEL_KIND.ai ? (
          <>
            <p className="mt-2 leading-relaxed text-white/80">{panel.text}</p>
            <h3 className="mt-5 font-terminal text-2xl tracking-wider text-matrix">
              {ERA_PANEL_TEXT.taughtTitle}
            </h3>
          </>
        ) : (
          <p className="mt-2 text-white/80">{typedByHandLine(project.year)}</p>
        )}
        <TaughtList bullets={panel.bullets} />
      </div>
    </section>
  );
};
