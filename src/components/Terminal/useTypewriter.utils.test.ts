import { describe, expect, it } from 'vitest';
import type { TypewriterState, TypewriterTiming } from './Terminal.types';
import { INITIAL_STATE } from './useTypewriter.consts';
import { isComplete, nextStep, visibleLines } from './useTypewriter.utils';

const TIMING: TypewriterTiming = { charDelayMs: 10, lineDelayMs: 100 };

function play(lines: readonly string[]) {
  const steps = [];
  let state: TypewriterState = INITIAL_STATE;
  for (let step = nextStep(lines, state, TIMING); step; step = nextStep(lines, state, TIMING)) {
    steps.push(step);
    state = step.state;
  }

  return { steps, state };
}

describe('nextStep', () => {
  it('types one character at a time', () => {
    expect(nextStep(['ab'], INITIAL_STATE, TIMING)).toEqual({
      state: { lineIndex: 0, charIndex: 1 },
      delayMs: 10,
    });
  });

  it('pauses for the line delay when moving to the next line', () => {
    expect(nextStep(['ab', 'c'], { lineIndex: 0, charIndex: 2 }, TIMING)).toEqual({
      state: { lineIndex: 1, charIndex: 0 },
      delayMs: 100,
    });
  });

  it('returns null once the last line is fully typed', () => {
    expect(nextStep(['ab'], { lineIndex: 0, charIndex: 2 }, TIMING)).toBeNull();
  });

  it('returns null for no lines', () => {
    expect(nextStep([], INITIAL_STATE, TIMING)).toBeNull();
  });

  it('steps through a blank line without typing anything', () => {
    const { steps } = play(['a', '', 'b']);

    expect(steps.map((step) => step.state)).toEqual([
      { lineIndex: 0, charIndex: 1 },
      { lineIndex: 1, charIndex: 0 },
      { lineIndex: 2, charIndex: 0 },
      { lineIndex: 2, charIndex: 1 },
    ]);
  });

  it('ends on the fully typed last line', () => {
    const lines = ['Wake up', '', 'Knock'];
    const { state } = play(lines);

    expect(isComplete(lines, state)).toBe(true);
    expect(visibleLines(lines, state)).toEqual(lines);
  });
});

describe('visibleLines', () => {
  it('shows finished lines in full and the current line partially', () => {
    expect(visibleLines(['one', 'two'], { lineIndex: 1, charIndex: 2 })).toEqual(['one', 'tw']);
  });

  it('shows nothing before typing starts on an empty first character', () => {
    expect(visibleLines(['one'], INITIAL_STATE)).toEqual(['']);
  });

  it('returns no lines for empty content', () => {
    expect(visibleLines([], INITIAL_STATE)).toEqual([]);
  });
});

describe('isComplete', () => {
  it('is false mid-line', () => {
    expect(isComplete(['abc'], { lineIndex: 0, charIndex: 1 })).toBe(false);
  });

  it('is true for empty content', () => {
    expect(isComplete([], INITIAL_STATE)).toBe(true);
  });
});

describe('nextStep with instant lines', () => {
  const lines = ['cmd', 'out1', 'out2', 'tail'];
  const instant = new Set([1, 2]);
  const timing: TypewriterTiming = { charDelayMs: 10, lineDelayMs: 100, outputDelayMs: 5 };

  it('shows an instant line whole, after the normal line delay', () => {
    expect(
      nextStep(lines, { lineIndex: 0, charIndex: 3 }, timing, { instantLines: instant }),
    ).toEqual({
      state: { lineIndex: 1, charIndex: 4 },
      delayMs: 100,
    });
  });

  it('uses the short output delay between two instant lines', () => {
    expect(
      nextStep(lines, { lineIndex: 1, charIndex: 4 }, timing, { instantLines: instant }),
    ).toEqual({
      state: { lineIndex: 2, charIndex: 4 },
      delayMs: 5,
    });
  });

  it('types the line after the output char by char again', () => {
    expect(
      nextStep(lines, { lineIndex: 2, charIndex: 4 }, timing, { instantLines: instant }),
    ).toEqual({
      state: { lineIndex: 3, charIndex: 0 },
      delayMs: 100,
    });
  });

  it('falls back to the line delay when no output delay is set', () => {
    const plain: TypewriterTiming = { charDelayMs: 10, lineDelayMs: 100 };

    expect(
      nextStep(lines, { lineIndex: 1, charIndex: 4 }, plain, { instantLines: instant })?.delayMs,
    ).toBe(100);
  });

  it('is complete when the last line is an instant line already shown', () => {
    expect(isComplete(['cmd', 'out'], { lineIndex: 1, charIndex: 3 })).toBe(true);
  });
});

describe('nextStep with slow lines', () => {
  const lines = ['cmd', '****', 'out'];
  const modes = { slowLines: new Set([1]) };
  const timing: TypewriterTiming = { charDelayMs: 10, lineDelayMs: 100, slowCharDelayMs: 150 };

  it('types a slow line one character at a time with the slow delay', () => {
    expect(nextStep(lines, { lineIndex: 1, charIndex: 0 }, timing, modes)).toEqual({
      state: { lineIndex: 1, charIndex: 1 },
      delayMs: 150,
    });
  });

  it('keeps the normal delay for other lines', () => {
    expect(nextStep(lines, { lineIndex: 0, charIndex: 0 }, timing, modes)?.delayMs).toBe(10);
  });

  it('falls back to the normal delay when no slow delay is set', () => {
    const plain: TypewriterTiming = { charDelayMs: 10, lineDelayMs: 100 };

    expect(nextStep(lines, { lineIndex: 1, charIndex: 0 }, plain, modes)?.delayMs).toBe(10);
  });
});
