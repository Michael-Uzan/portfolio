import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useGameLoop } from './useGameLoop';

describe('useGameLoop', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      return setTimeout(() => {
        cb(performance.now());
      }, 16);
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => {
      clearTimeout(id);
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('calls onFrame with a dt while running', () => {
    const onFrame = vi.fn();
    renderHook(() => {
      useGameLoop(true, onFrame);
    });
    vi.advanceTimersByTime(100);
    expect(onFrame.mock.calls.length).toBeGreaterThan(3);
    expect(onFrame.mock.calls[1]?.[0]).toBeGreaterThan(0);
  });

  it('stops when running turns false', () => {
    const onFrame = vi.fn();
    const { rerender } = renderHook(
      ({ running }) => {
        useGameLoop(running, onFrame);
      },
      { initialProps: { running: true } },
    );
    vi.advanceTimersByTime(50);
    rerender({ running: false });
    const calls = onFrame.mock.calls.length;
    vi.advanceTimersByTime(200);
    expect(onFrame.mock.calls.length).toBe(calls);
  });
});
