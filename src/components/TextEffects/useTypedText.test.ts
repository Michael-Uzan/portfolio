import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TYPING } from '@/config/textEffects.config';
import { useTypedText } from './useTypedText';

function tick(ticks: number) {
  act(() => {
    vi.advanceTimersByTime(ticks * TYPING.charMs);
  });
}

describe('useTypedText', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts empty and types one character per tick', () => {
    const onDone = vi.fn();
    const { result } = renderHook(() => useTypedText('abc', true, onDone));
    expect(result.current).toBe('');
    tick(1);
    expect(result.current).toBe('a');
    tick(2);
    expect(result.current).toBe('abc');
    tick(5);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('shows the full text when not playing', () => {
    const { result } = renderHook(() => useTypedText('abc', false));
    expect(result.current).toBe('abc');
  });
});
