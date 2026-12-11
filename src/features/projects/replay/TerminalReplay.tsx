import { useMemo, useRef } from 'react';
import { REPLAY } from '@/config/projects.config';
import { useInView } from '@/hooks/useInView';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';
import { ReplayScreen } from './ReplayScreen';
import { useEntryCount } from './useEntryCount';

interface TerminalReplayProps {
  lines: readonly string[];
  /** Accessible name for the region. */
  label: string;
  /** The card's short version: only the first lines. */
  compact?: boolean;
}

/**
 * A recorded terminal run typed out again: plays while on screen, holds its place off screen,
 * restarts on the way back in. Reduced motion shows the final frame.
 */
export const TerminalReplay = ({ lines, label, compact = false }: TerminalReplayProps) => {
  const regionRef = useRef<HTMLElement>(null);
  const inView = useInView(regionRef);
  const reducedMotion = usePrefersReducedMotion();
  const entries = useEntryCount(inView);
  const shown = useMemo(
    () => (compact ? lines.slice(0, REPLAY.compactLines) : lines),
    [compact, lines],
  );

  return (
    <section
      ref={regionRef}
      aria-label={label}
      className={cn(
        'px-4 py-3 text-left font-terminal leading-snug',
        compact ? 'text-sm' : 'text-sm md:text-lg',
      )}
    >
      <div className="sr-only">
        {shown.map((line, index) => (
          <p key={index}>{line}</p>
        ))}
      </div>
      <ReplayScreen key={entries} lines={shown} animate={!reducedMotion} paused={!inView} />
    </section>
  );
};
