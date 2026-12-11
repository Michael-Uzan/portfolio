import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DECODE } from '@/config/textEffects.config';
import { useDecodeText } from './useDecodeText';

function tick(ticks: number) {
  act(() => {
    vi.advanceTimersByTime(ticks * DECODE.stepMs);
  });
}

describe('useDecodeText', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the text, scrambles it, then settles', () => {
    const { result } = renderHook(() => useDecodeText('abc', true));
    expect(result.current).toBe('abc');
    tick(1);
    expect(result.current).not.toBe('abc');
    expect(Array.from(result.current)).toHaveLength(3);
    expect(result.current.startsWith('a')).toBe(true);
    tick(2);
    expect(result.current).toBe('abc');
  });

  it('shows the text when play stops mid-run', () => {
    const { result, rerender } = renderHook(({ play }) => useDecodeText('abc', play), {
      initialProps: { play: true },
    });
    tick(1);
    rerender({ play: false });
    expect(result.current).toBe('abc');
  });
});
