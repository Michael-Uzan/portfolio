import { TERMINAL } from '@/config/terminal.config';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';
import { splitHighlights } from './Terminal.utils';
import { useTypewriter } from './useTypewriter';

interface TerminalProps {
  lines: readonly string[];
  /** Accessible name for the region. */
  label: string;
  /** Phrases rendered white. */
  highlights?: readonly string[];
  className?: string;
}

const renderSegments = (line: string, highlights: readonly string[]) => {
  return splitHighlights(line, highlights).map((segment, index) =>
    segment.highlight ? (
      <span key={index} className="text-white text-glow">
        {segment.text}
      </span>
    ) : (
      segment.text
    ),
  );
};

export const Terminal = ({ lines, label, highlights = [], className }: TerminalProps) => {
  const reducedMotion = usePrefersReducedMotion();
  const { lines: typed } = useTypewriter(lines, TERMINAL, !reducedMotion);
  const render = (line: string) => renderSegments(line, highlights);
  const lastIndex = typed.length - 1;

  return (
    <section
      aria-label={label}
      className={cn(
        'border-matrix/60 rounded-md border bg-black/80 px-5 py-3 text-left font-terminal text-xl leading-tight md:text-2xl text-matrix shadow-[0_0_0_1px_rgb(31_168_79/0.5),0_0_24px_rgb(31_168_79/0.6),0_0_64px_rgb(31_168_79/0.4),0_0_120px_rgb(31_168_79/0.25)] backdrop-blur-sm',
        className,
      )}
    >
      <div className="sr-only">
        {lines.map((line, index) => (line ? <p key={index}>{line}</p> : null))}
      </div>

      {/* The invisible full copy reserves the final height so typing never shifts the layout. */}
      <div aria-hidden="true" className="grid">
        <div className="invisible col-start-1 row-start-1">
          {lines.map((line, index) => (
            <p key={index} className="min-h-[1lh] whitespace-pre-wrap">
              {render(line)}
            </p>
          ))}
        </div>
        <div data-testid="terminal-visible" className="col-start-1 row-start-1">
          {typed.map((line, index) => (
            <p key={index} className="min-h-[1lh] whitespace-pre-wrap">
              {render(line)}
              {index === lastIndex && (
                <span className="terminal-cursor ml-1 inline-block h-[0.9em] w-[0.5em] translate-y-[0.1em] bg-matrix" />
              )}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
};
