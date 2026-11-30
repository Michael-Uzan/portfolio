import { BULLET_TERMINAL } from '@/config/bulletTime.config';
import { cn } from '@/lib/utils';

interface TerminalLineProps {
  line: string;
  /** The line being typed; it gets the blinking cursor. */
  active: boolean;
}

/** A typed command (prompt included) is white; everything else is green output. */
export const TerminalLine = ({ line, active }: TerminalLineProps) => {
  const isCommand = line.startsWith(BULLET_TERMINAL.prompt.trim());

  return (
    <p className={cn('min-h-[1lh] whitespace-pre-wrap', isCommand && 'text-white')}>
      {line}
      {active && (
        <span className="terminal-cursor ml-1 inline-block h-[0.9em] w-[0.5em] translate-y-[0.1em] bg-matrix" />
      )}
    </p>
  );
};
