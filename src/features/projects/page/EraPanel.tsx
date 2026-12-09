import { ERA_PANEL_KIND } from '@/consts/projects.consts';
import { cn } from '@/lib/utils';
import type { Project } from '@/types/projects.types';
import { ERA_PANEL_TEXT } from '../projects.consts';
import { typedByHandLine } from '../projects.utils';

interface EraPanelProps {
  project: Project;
}

/** Green "how AI helped" for AI projects; grey "what it taught me" for those typed by hand. */
export const EraPanel = ({ project }: EraPanelProps) => {
  const panel = project.eraPanel;
  const ai = panel.kind === ERA_PANEL_KIND.ai;
  const text = ai ? ERA_PANEL_TEXT.ai : ERA_PANEL_TEXT.hand;

  return (
    <section
      className={cn(
        'grid gap-4 rounded-2xl border p-5 md:grid-cols-[auto_1fr] md:gap-5 md:p-6',
        ai
          ? 'border-matrix bg-gradient-to-br from-matrix/12 to-black/20'
          : 'border-neutral-500/50 bg-neutral-800/20',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'font-terminal text-5xl leading-none',
          ai ? 'text-matrix text-glow' : 'text-neutral-400',
        )}
      >
        {text.mark}
      </span>
      <div>
        <p
          className={cn(
            'font-mono text-xs tracking-[0.25em]',
            ai ? 'text-matrix/70' : 'text-neutral-400',
          )}
        >
          {text.eyebrow}
        </p>
        <h2
          className={cn(
            'mt-1 font-terminal text-2xl tracking-wider',
            ai ? 'text-matrix' : 'text-neutral-200',
          )}
        >
          {text.title}
        </h2>
        {panel.kind === ERA_PANEL_KIND.ai ? (
          <p className="mt-2 leading-relaxed text-white/80">{panel.text}</p>
        ) : (
          <>
            <p className="mt-2 text-white/80">{typedByHandLine(project.year)}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-white/80 marker:text-neutral-500">
              {panel.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
};
