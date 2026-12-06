import { BULLET_TERMINAL } from '@/config/bulletTime.config';
import { cn } from '@/lib/utils';
import { isMaskedLine } from './terminalLines.utils';

interface TerminalLineProps {
  line: string;
  /** The line being typed; it gets the blinking cursor. */
  active: boolean;
}

/** What the visitor types (a command with its prompt, or a masked password) is white; output is green. */
export const TerminalLine = ({ line, active }: TerminalLineProps) => {
  const isInput = line.startsWith(BULLET_TERMINAL.prompt.trim()) || isMaskedLine(line);

  return (
    <p className={cn('min-h-[1lh] whitespace-pre-wrap', isInput && 'text-white')}>
      {line}
      {active ? (
        <span className="terminal-cursor ml-1 inline-block h-[0.9em] w-[0.5em] translate-y-[0.125em] bg-matrix align-top" />
      ) : null}
    </p>
  );
};
