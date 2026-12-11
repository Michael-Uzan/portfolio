import { DETAIL_KIND } from '@/consts/projects.consts';
import { cn } from '@/lib/utils';
import type { ProjectDetailOf } from '@/types/projects.types';
import { DETAIL_PANEL, DETAIL_SCROLL } from './details.styles';
import { codeLines, isCommentLine } from './details.utils';

interface DetailCodeProps {
  block: ProjectDetailOf<typeof DETAIL_KIND.code>;
}

/** A trimmed code excerpt under a file-name header; comment lines are dimmed. */
export const DetailCode = ({ block }: DetailCodeProps) => {
  return (
    <div className={cn(DETAIL_PANEL, 'overflow-hidden')}>
      <p
        aria-hidden="true"
        className="border-b border-matrix/25 px-3 py-1.5 font-mono text-xs text-matrix/70"
      >
        {block.label}
      </p>
      <pre
        role="region"
        aria-label={block.label}
        // Scroll box: keyboard users must reach it to scroll sideways (axe scrollable-region-focusable).
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={cn(DETAIL_SCROLL, 'p-3 font-mono text-xs leading-relaxed md:text-sm')}
      >
        <code>
          {codeLines(block.code).map((line, index) => (
            <span
              key={`${String(index)}-${line}`}
              className={cn(
                'block min-h-[1lh]',
                isCommentLine(line) ? 'text-white/60' : 'text-green-100',
              )}
            >
              {line}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
};
