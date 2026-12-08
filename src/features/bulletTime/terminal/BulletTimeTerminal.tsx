import { useEffect, useMemo } from 'react';
import { useTypewriter } from '@/components/Terminal/useTypewriter';
import { BULLET_TERMINAL, BULLET_TIME } from '@/config/bulletTime.config';
import { introBlock } from '@/content/bulletTime';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { TerminalBlock } from '@/types/bulletTime.types';
import { isMaskedLine, outputLineIndexes, typedInputLineIndexes } from './terminalLines.utils';
import { TerminalLine } from './TerminalLine';

interface BulletTimeTerminalProps {
  block: TerminalBlock;
  onTypingDone: () => void;
}

/** Types one block. Remount it (new `key`) to type the next block from scratch. */
export const BulletTimeTerminal = ({ block, onTypingDone }: BulletTimeTerminalProps) => {
  const reducedMotion = usePrefersReducedMotion();
  const lineModes = useMemo(
    () => ({
      instantLines: outputLineIndexes(block.lines, BULLET_TERMINAL.prompt),
      slowLines: typedInputLineIndexes(block.lines),
    }),
    [block.lines],
  );
  const { lines, isDone } = useTypewriter(
    block.lines,
    block.id === introBlock.id ? BULLET_TIME.introTyping : BULLET_TIME.typing,
    !reducedMotion,
    lineModes,
  );

  useEffect(() => {
    if (isDone) {
      onTypingDone();
    }
  }, [isDone, onTypingDone]);

  const lastIndex = lines.length - 1;

  return (
    <section
      aria-label="Terminal about Michael"
      className="h-60 w-full max-w-xl overflow-hidden rounded-md border border-matrix/60 bg-black/80 px-5 py-3 text-left font-terminal text-xl leading-tight text-matrix shadow-[0_0_0_1px_rgb(74_222_128/0.5),0_0_24px_rgb(74_222_128/0.6),0_0_64px_rgb(74_222_128/0.4)] backdrop-blur-sm md:h-72 md:text-2xl"
    >
      <div className="sr-only" aria-live="polite">
        {block.lines.map((line, index) =>
          line && !isMaskedLine(line) ? <p key={index}>{line}</p> : null,
        )}
      </div>
      <div aria-hidden="true">
        {lines.map((line, index) => (
          <TerminalLine key={index} line={line} active={index === lastIndex} />
        ))}
      </div>
    </section>
  );
};
