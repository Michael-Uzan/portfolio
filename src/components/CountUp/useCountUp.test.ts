import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { COUNT_UP } from '@/config/countUp.config';
import { useCountUp } from './useCountUp';

function tick(ticks: number) {
  act(() => {
    vi.advanceTimersByTime(ticks * COUNT_UP.stepMs);
  });
}

describe('useCountUp', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the target, then counts up to it from 1', () => {
    const { result } = renderHook(() => useCountUp(28, true));
    expect(result.current).toBe(28);
    tick(1);
    expect(result.current).toBe(1);
    tick(27);
    expect(result.current).toBe(28);
  });

  it('shows the target when play stops mid-run', () => {
    const { result, rerender } = renderHook(({ play }) => useCountUp(28, play), {
      initialProps: { play: true },
    });
    tick(3);
    rerender({ play: false });
    expect(result.current).toBe(28);
  });

  it('steps by the last decimal digit', () => {
    const { result } = renderHook(() => useCountUp(0.11, true));
    tick(1);
    expect(result.current).toBe(0.01);
    tick(10);
    expect(result.current).toBe(0.11);
  });
});
