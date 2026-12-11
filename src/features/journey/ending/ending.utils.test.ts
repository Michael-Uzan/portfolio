import { afterEach, describe, expect, it, vi } from 'vitest';
import { currentYear } from './ending.utils';

describe('currentYear', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('reads the year from the clock', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2030-06-01'));

    expect(currentYear()).toBe(2030);
  });
});
