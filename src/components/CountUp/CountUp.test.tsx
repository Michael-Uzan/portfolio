import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { COUNT_UP } from '@/config/countUp.config';
import { CountUp } from './CountUp';

function shown(): string {
  return screen.getByTestId('count-up-visible').textContent;
}

describe('CountUp', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the final value with its prefix and suffix at rest', () => {
    render(<CountUp target={0.11} play={false} prefix="$" />);

    expect(shown()).toBe('$0.11');
    expect(screen.getByText('$0.11', { selector: '.sr-only' })).toBeInTheDocument();
  });

  it('counts whole numbers one by one', () => {
    render(<CountUp target={3} play suffix="%" />);

    act(() => {
      vi.advanceTimersByTime(COUNT_UP.stepMs);
    });
    expect(shown()).toBe('1%');
    act(() => {
      vi.advanceTimersByTime(COUNT_UP.stepMs * 3);
    });
    expect(shown()).toBe('3%');
  });

  it('counts decimals in steps of their last digit', () => {
    render(<CountUp target={0.11} play prefix="$" />);

    act(() => {
      vi.advanceTimersByTime(COUNT_UP.stepMs);
    });
    expect(shown()).toBe('$0.01');
    act(() => {
      vi.advanceTimersByTime(COUNT_UP.stepMs * 11);
    });
    expect(shown()).toBe('$0.11');
  });
});
