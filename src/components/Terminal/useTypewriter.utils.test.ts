import { describe, expect, it } from 'vitest';
import type { TypewriterState, TypewriterTiming } from './Terminal.types';
import { INITIAL_STATE, isComplete, nextStep, visibleLines } from './useTypewriter.utils';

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
