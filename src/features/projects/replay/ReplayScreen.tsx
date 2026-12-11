import { useMemo } from 'react';
import { useTypewriter } from '@/components/Terminal/useTypewriter';
import { REPLAY } from '@/config/projects.config';
import { cn } from '@/lib/utils';
import { TONE_CLASS } from './replay.styles';
import { lineTone, outputLineModes } from './replay.utils';

interface ReplayScreenProps {
  lines: readonly string[];
  animate: boolean;
  paused: boolean;
}

/** The typed lines over an invisible full copy, so typing never shifts the layout. */
export const ReplayScreen = ({ lines, animate, paused }: ReplayScreenProps) => {
  const modes = useMemo(() => outputLineModes(lines), [lines]);
  const { lines: typed } = useTypewriter(lines, REPLAY, animate, modes, paused);
  const lastIndex = typed.length - 1;

  return (
    <div aria-hidden="true" className="grid">
      <div className="invisible col-start-1 row-start-1">
        {lines.map((line, index) => (
          <p key={index} className="min-h-[1lh] whitespace-pre-wrap">
            {line}
          </p>
        ))}
      </div>
      <div data-testid="replay-visible" className="col-start-1 row-start-1">
        {typed.map((line, index) => (
          <p
            key={index}
            className={cn('min-h-[1lh] whitespace-pre-wrap', TONE_CLASS[lineTone(line)])}
          >
            {line}
            {index === lastIndex ? (
              <span className="terminal-cursor ml-1 inline-block h-[0.9em] w-[0.5em] translate-y-[0.125em] bg-current align-top" />
            ) : null}
          </p>
        ))}
      </div>
    </div>
  );
};
