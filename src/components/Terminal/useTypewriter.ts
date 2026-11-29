import { useEffect, useState } from 'react';
import type { TypewriterState, TypewriterTiming } from './Terminal.types';
import { INITIAL_STATE, isComplete, nextStep, visibleLines } from './useTypewriter.utils';

export interface UseTypewriterResult {
  lines: string[];
  isDone: boolean;
}

export function useTypewriter(
  lines: readonly string[],
  timing: TypewriterTiming & { startDelayMs: number },
  animate: boolean,
): UseTypewriterResult {
  const [state, setState] = useState<TypewriterState>(INITIAL_STATE);
  const { charDelayMs, lineDelayMs, startDelayMs } = timing;

  useEffect(() => {
    if (!animate) {
      return undefined;
    }
    const step = nextStep(lines, state, { charDelayMs, lineDelayMs });
    if (!step) {
      return undefined;
    }
    const isFirstStep = state === INITIAL_STATE;
    const id = window.setTimeout(
      () => {
        setState(step.state);
      },
      isFirstStep ? startDelayMs + step.delayMs : step.delayMs,
    );

    return () => {
      window.clearTimeout(id);
    };
  }, [animate, lines, state, charDelayMs, lineDelayMs, startDelayMs]);

  if (!animate) {
    return { lines: [...lines], isDone: true };
  }

  return { lines: visibleLines(lines, state), isDone: isComplete(lines, state) };
}
