import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useInView } from './useInView';

function stubObserver() {
  const observer = vi.fn<
    (callback: IntersectionObserverCallback, options?: IntersectionObserverInit) => unknown
  >(function observerStub() {
    return { observe: vi.fn(), disconnect: vi.fn() };
  });
  vi.stubGlobal('IntersectionObserver', observer);

  return observer;
}

function renderInView(rootMargin?: string) {
  const ref = { current: document.createElement('div') };

  return renderHook(() => useInView(ref, rootMargin));
}

describe('useInView', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('passes the root margin to the observer', () => {
    const observer = stubObserver();
    renderInView('0px 0px -85% 0px');
    expect(observer.mock.calls[0]?.[1]).toEqual({ rootMargin: '0px 0px -85% 0px' });
  });

  it('leaves the margin undefined when omitted', () => {
    const observer = stubObserver();
    renderInView();
    expect(observer.mock.calls[0]?.[1]?.rootMargin).toBeUndefined();
  });
});
