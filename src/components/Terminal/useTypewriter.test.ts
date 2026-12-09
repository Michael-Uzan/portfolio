import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { TypewriterTiming } from './Terminal.types';
import { useTypewriter } from './useTypewriter';

const TIMING: TypewriterTiming = { charDelayMs: 10, lineDelayMs: 100 };
const START_DELAY_MS = 50;
const LINES = ['ab', 'c'];

function setup(animate = true) {
  return renderHook(() =>
    useTypewriter(LINES, { ...TIMING, startDelayMs: START_DELAY_MS }, animate),
  );
}

describe('useTypewriter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts empty and types after the start delay', () => {
    const { result } = setup();
    expect(result.current.lines).toEqual(['']);
    expect(result.current.isDone).toBe(false);

    act(() => {
      vi.advanceTimersByTime(START_DELAY_MS + TIMING.charDelayMs);
    });
    expect(result.current.lines).toEqual(['a']);
  });

  it('types everything, then reports done', () => {
    const { result } = setup();

    // Each step schedules the next only after React re-renders, so advance in slices.
    for (let tick = 0; tick < 30; tick += 1) {
      act(() => {
        vi.advanceTimersByTime(START_DELAY_MS + TIMING.lineDelayMs);
      });
    }

    expect(result.current.lines).toEqual(LINES);
    expect(result.current.isDone).toBe(true);
  });

  it('shows the full text immediately when animation is off', () => {
    const { result } = setup(false);

    expect(result.current.lines).toEqual(LINES);
    expect(result.current.isDone).toBe(true);
  });

  it('stops scheduling timers on unmount', () => {
    const { unmount } = setup();
    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });

  it('holds its place while paused', () => {
    const { result, rerender } = renderHook(
      ({ paused }: { paused: boolean }) =>
        useTypewriter(LINES, { ...TIMING, startDelayMs: START_DELAY_MS }, true, undefined, paused),
      { initialProps: { paused: false } },
    );
    act(() => {
      vi.advanceTimersByTime(START_DELAY_MS + TIMING.charDelayMs);
    });
    rerender({ paused: true });
    for (let tick = 0; tick < 30; tick += 1) {
      act(() => {
        vi.advanceTimersByTime(TIMING.lineDelayMs);
      });
    }

    expect(result.current.lines).toEqual(['a']);
  });
});
