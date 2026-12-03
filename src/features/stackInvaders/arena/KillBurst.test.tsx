import { act, render } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { MATRIX_GREEN } from '@/theme/colors';
import { KillBurst } from './KillBurst';

const burst = {
  id: 'React:1',
  name: 'React',
  color: MATRIX_GREEN.bright,
  x: 50,
  y: 50,
  from: null,
};

describe('KillBurst', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn(() => 1),
    );
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('is removed burstMs after mounting, even if onDone changes on re-render', () => {
    const targetRef = createRef<HTMLSpanElement>();
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = render(<KillBurst burst={burst} targetRef={targetRef} onDone={first} />);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    rerender(<KillBurst burst={burst} targetRef={targetRef} onDone={second} />);
    act(() => {
      vi.advanceTimersByTime(STACK_INVADERS.burstMs - 500 + 10);
    });
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledWith(burst.id);
  });
});
