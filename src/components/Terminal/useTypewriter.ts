import { useEffect, useState } from 'react';
import type { LineModes, TypewriterState, TypewriterTiming } from './Terminal.types';
import { INITIAL_STATE } from './useTypewriter.consts';
import { isComplete, nextStep, visibleLines } from './useTypewriter.utils';

export interface UseTypewriterResult {
  lines: string[];
  isDone: boolean;
}

export function useTypewriter(
  lines: readonly string[],
  timing: TypewriterTiming & { startDelayMs: number },
  animate: boolean,
  /** Lines that appear whole or are typed slowly instead of the usual way. */
  lineModes?: LineModes,
  /** Holds the current place (off screen) without showing every line the way `animate: false` does. */
  paused = false,
): UseTypewriterResult {
  const [state, setState] = useState<TypewriterState>(INITIAL_STATE);
  const { charDelayMs, lineDelayMs, outputDelayMs, slowCharDelayMs, startDelayMs } = timing;

  useEffect(() => {
    if (!animate || paused) {
      return undefined;
    }
    const step = nextStep(
      lines,
      state,
      { charDelayMs, lineDelayMs, outputDelayMs, slowCharDelayMs },
      lineModes,
    );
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
  }, [
    animate,
    paused,
    lines,
    state,
    charDelayMs,
    lineDelayMs,
    outputDelayMs,
    slowCharDelayMs,
    startDelayMs,
    lineModes,
  ]);

  if (!animate) {
    return { lines: [...lines], isDone: true };
  }

  return { lines: visibleLines(lines, state), isDone: isComplete(lines, state) };
}
