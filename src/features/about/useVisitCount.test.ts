import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useInView } from '@/hooks/useInView';
import { useVisitCount } from './useVisitCount';

vi.mock('@/hooks/useInView', () => ({ useInView: vi.fn() }));

describe('useVisitCount', () => {
  beforeEach(() => {
    vi.mocked(useInView).mockReturnValue(false);
  });

  it('counts up each time the section leaves the screen, not when it arrives', () => {
    const { result, rerender } = renderHook(() => useVisitCount({ current: null }));
    const see = (inView: boolean) => {
      vi.mocked(useInView).mockReturnValue(inView);
      rerender();

      return result.current;
    };

    expect(result.current).toBe(0);
    expect(see(true)).toBe(0);
    expect(see(false)).toBe(1);
    expect(see(true)).toBe(1);
    expect(see(false)).toBe(2);
  });
});
