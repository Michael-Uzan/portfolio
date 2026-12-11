import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSteps } from './useSteps';

const STEP_MS = 10;

function tick(ticks: number) {
  act(() => {
    vi.advanceTimersByTime(ticks * STEP_MS);
  });
}

describe('useSteps', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('is at rest before the first tick, counts, then rests again', () => {
    const onDone = vi.fn();
    const { result } = renderHook(() => useSteps(3, STEP_MS, true, { onDone }));
    expect(result.current).toBeNull();
    tick(1);
    expect(result.current).toBe(1);
    tick(1);
    expect(result.current).toBe(2);
    tick(1);
    expect(result.current).toBeNull();
    tick(5);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('starts at zero when asked', () => {
    const { result } = renderHook(() => useSteps(3, STEP_MS, true, { startAtZero: true }));
    expect(result.current).toBe(0);
  });

  it('stays at rest when not playing', () => {
    const { result } = renderHook(() => useSteps(3, STEP_MS, false, { startAtZero: true }));
    tick(5);
    expect(result.current).toBeNull();
  });

  it.each([
    { resetOnStop: true, expected: null },
    { resetOnStop: false, expected: 1 },
  ])('on stop with resetOnStop $resetOnStop', ({ resetOnStop, expected }) => {
    const { result, rerender } = renderHook(
      ({ play }) => useSteps(3, STEP_MS, play, { resetOnStop }),
      { initialProps: { play: true } },
    );
    tick(1);
    rerender({ play: false });
    expect(result.current).toBe(expected);
  });

  it('starts over when restartKey changes', () => {
    const { result, rerender } = renderHook(
      ({ restartKey }) => useSteps(3, STEP_MS, true, { restartKey }),
      { initialProps: { restartKey: 'abc' } },
    );
    tick(3);
    rerender({ restartKey: 'xyz' });
    tick(1);
    expect(result.current).toBe(1);
  });

  it('clears its interval on unmount', () => {
    const { unmount } = renderHook(() => useSteps(3, STEP_MS, true));
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
