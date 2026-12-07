import { TerminalCursor } from '@/components/TerminalCursor';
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
      {active ? <TerminalCursor /> : null}
    </p>
  );
};
