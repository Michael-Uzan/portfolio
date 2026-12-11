import { useEffect, useState } from 'react';
import type { StepsOptions } from './useSteps.types';

/** While `play` is on, counts one step per `stepMs` up to `total`. Returns `null` at rest and when done. */
export function useSteps(
  total: number,
  stepMs: number,
  play: boolean,
  { onDone, startAtZero = false, resetOnStop = false, restartKey }: StepsOptions = {},
): number | null {
  const [step, setStep] = useState<number | null>(play && startAtZero ? 0 : null);

  useEffect(() => {
    if (!play) {
      return;
    }
    let current = 0;
    const intervalId = window.setInterval(() => {
      current += 1;
      const done = current >= total;
      setStep(done ? null : current);
      if (done) {
        window.clearInterval(intervalId);
        onDone?.();
      }
    }, stepMs);

    return () => {
      window.clearInterval(intervalId);
      if (resetOnStop) {
        setStep(null);
      }
    };
  }, [total, stepMs, play, onDone, resetOnStop, restartKey]);

  return step;
}
