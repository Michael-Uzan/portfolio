import type {
  LineModes,
  TypewriterState,
  TypewriterStep,
  TypewriterTiming,
} from './Terminal.types';

export const INITIAL_STATE: TypewriterState = { lineIndex: 0, charIndex: 0 };

export function isComplete(lines: readonly string[], state: TypewriterState): boolean {
  const lastIndex = lines.length - 1;
  const lastLine = lines[lastIndex];
  if (lastLine === undefined) {
    return true;
  }

  return state.lineIndex >= lastIndex && state.charIndex >= lastLine.length;
}

export function nextStep(
  lines: readonly string[],
  state: TypewriterState,
  timing: TypewriterTiming,
  modes: LineModes = {},
): TypewriterStep | null {
  const { instantLines = new Set<number>(), slowLines = new Set<number>() } = modes;
  if (isComplete(lines, state)) {
    return null;
  }
  const line = lines[state.lineIndex] ?? '';
  if (state.charIndex < line.length) {
    return {
      state: { lineIndex: state.lineIndex, charIndex: state.charIndex + 1 },
      delayMs: slowLines.has(state.lineIndex)
        ? (timing.slowCharDelayMs ?? timing.charDelayMs)
        : timing.charDelayMs,
    };
  }

  const nextIndex = state.lineIndex + 1;
  if (instantLines.has(nextIndex)) {
    const afterOutput = instantLines.has(state.lineIndex);

    return {
      state: { lineIndex: nextIndex, charIndex: (lines[nextIndex] ?? '').length },
      delayMs: afterOutput ? (timing.outputDelayMs ?? timing.lineDelayMs) : timing.lineDelayMs,
    };
  }

  return { state: { lineIndex: nextIndex, charIndex: 0 }, delayMs: timing.lineDelayMs };
}

export function visibleLines(lines: readonly string[], state: TypewriterState): string[] {
  if (lines.length === 0) {
    return [];
  }
  const finished = lines.slice(0, state.lineIndex);
  const current = (lines[state.lineIndex] ?? '').slice(0, state.charIndex);

  return [...finished, current];
}
