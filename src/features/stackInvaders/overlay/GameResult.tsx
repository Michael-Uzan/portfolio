import { useEffect, useRef } from 'react';
import { stack } from '@/content/stack';
import { formatScore } from '../hud/hud.utils';
import { RabbitButton } from './RabbitButton';
import { StackSummary } from './StackSummary';

interface GameResultProps {
  failed: boolean;
  score: number;
  unlockedCount: number;
  total: number;
  onRestart: () => void;
}

/** Failed / won screen. Focus lands on the rabbit; the verdict is a live region. */
export const GameResult = ({ failed, score, unlockedCount, total, onRestart }: GameResultProps) => {
  const restartRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    restartRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      className={
        failed
          ? 'absolute inset-0 z-10 flex flex-col items-center justify-center-safe gap-3 overflow-y-auto bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-alert-deep)_53%,transparent),#000c_70%)] p-4 text-center'
          : 'absolute inset-0 z-10 flex flex-col items-center justify-center-safe gap-3 overflow-y-auto bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-matrix-deep)_55%,transparent),#000c_70%)] p-4 text-center'
      }
    >
      <div role="status" className="flex flex-col items-center gap-3">
        <p
          className={
            failed
              ? 'font-mono text-3xl font-bold tracking-widest text-alert [text-shadow:0_0_12px_var(--color-alert),3px_0_#0ff8] md:text-4xl'
              : 'font-mono text-3xl font-bold tracking-widest text-matrix text-glow-sm md:text-4xl'
          }
        >
          {failed ? 'SYSTEM FAILURE' : 'THERE IS NO BUG'}
        </p>
        {failed && <p className="text-sm text-neutral-300">The Matrix has you.</p>}
        <p className="text-sm text-neutral-300">
          Score {formatScore(score)} ·{' '}
          {failed ? `${unlockedCount} of ${total} unlocked` : 'full stack unlocked'}
        </p>
      </div>
      <RabbitButton failed={failed} onClick={onRestart} buttonRef={restartRef} />
      {!failed && <StackSummary items={stack} />}
    </div>
  );
};
