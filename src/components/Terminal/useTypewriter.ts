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
  /** Lines that appear whole instead of being typed, like command output. */
  instantLines?: ReadonlySet<number>,
): UseTypewriterResult {
  const [state, setState] = useState<TypewriterState>(INITIAL_STATE);
  const { charDelayMs, lineDelayMs, outputDelayMs, startDelayMs } = timing;

  useEffect(() => {
    if (!animate) {
      return undefined;
    }
    const step = nextStep(lines, state, { charDelayMs, lineDelayMs, outputDelayMs }, instantLines);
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
  }, [animate, lines, state, charDelayMs, lineDelayMs, outputDelayMs, startDelayMs, instantLines]);

  if (!animate) {
    return { lines: [...lines], isDone: true };
  }

  return { lines: visibleLines(lines, state), isDone: isComplete(lines, state) };
}
