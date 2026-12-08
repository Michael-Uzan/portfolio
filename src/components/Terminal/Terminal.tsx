import type { ReactNode } from 'react';
import { TERMINAL } from '@/config/terminal.config';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';
import { useTypewriter } from './useTypewriter';

interface TerminalProps {
  lines: readonly string[];
  /** Accessible name for the region. */
  label: string;
  className?: string;
  /** Shown under the typed lines, inside the same box (e.g. actions). */
  children?: ReactNode;
}

export const Terminal = ({ lines, label, className, children }: TerminalProps) => {
  const reducedMotion = usePrefersReducedMotion();
  const { lines: typed } = useTypewriter(lines, TERMINAL, !reducedMotion);
  const lastIndex = typed.length - 1;

  return (
    <section
      aria-label={label}
      className={cn(
        'border-matrix/60 rounded-md border bg-black/80 px-5 py-3 text-left font-terminal text-xl leading-tight md:text-2xl text-matrix shadow-[0_0_0_1px_rgb(74_222_128/0.5),0_0_24px_rgb(74_222_128/0.6),0_0_64px_rgb(74_222_128/0.4),0_0_120px_rgb(74_222_128/0.25)] backdrop-blur-sm',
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
              {line}
            </p>
          ))}
        </div>
        <div data-testid="terminal-visible" className="col-start-1 row-start-1">
          {typed.map((line, index) => (
            <p key={index} className="min-h-[1lh] whitespace-pre-wrap">
              {line}
              {index === lastIndex ? (
                <span className="terminal-cursor ml-1 inline-block h-[0.9em] w-[0.5em] translate-y-[0.125em] bg-current align-top" />
              ) : null}
            </p>
          ))}
        </div>
      </div>
      {children}
    </section>
  );
};
