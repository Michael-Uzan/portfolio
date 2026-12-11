import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EYEBROW_RABBIT_TUNING } from '@/config/rabbit.config';
import { EYEBROW_RABBIT, EYEBROW_STATE } from '@/consts/rabbit.consts';
import { mockMatchMedia } from '@/test/matchMedia';
import { EyebrowDecode } from './EyebrowDecode';
import { EyebrowPeek } from './EyebrowPeek';

interface FakeObserver {
  callback: IntersectionObserverCallback;
  rootMargin: string | undefined;
}

const observers: FakeObserver[] = [];

function stubObserver() {
  observers.length = 0;
  vi.stubGlobal(
    'IntersectionObserver',
    vi.fn(function observerStub(
      callback: IntersectionObserverCallback,
      options?: IntersectionObserverInit,
    ) {
      observers.push({ callback, rootMargin: options?.rootMargin });

      return { observe: vi.fn(), disconnect: vi.fn() };
    }),
  );
}

function fire(rootMargin: string | undefined, isIntersecting: boolean) {
  const target = observers.find((observer) => observer.rootMargin === rootMargin);
  act(() => {
    target?.callback([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver);
  });
}

describe('useEyebrowState', () => {
  beforeEach(() => {
    mockMatchMedia([]);
    stubObserver();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('decode waits until the eyebrow is high up, clear of the About rain curtain', () => {
    const { container } = render(<EyebrowDecode />);
    const state = () =>
      container.querySelector('[data-eyebrow-rabbit]')?.getAttribute('data-state');

    // On screen, but still low enough for the curtain to cover it.
    fire(undefined, true);
    expect(state()).toBe(EYEBROW_STATE.hidden);

    fire('0px 0px -70% 0px', true);
    expect(state()).toBe(EYEBROW_STATE.play);
  });

  it('plays on entering the zone, hides once off screen, and plays again on re-entry', () => {
    const { container } = render(<EyebrowPeek />);
    const state = () =>
      container.querySelector('[data-eyebrow-rabbit]')?.getAttribute('data-state');
    const peekMargin = EYEBROW_RABBIT_TUNING.playRootMargin[EYEBROW_RABBIT.peek];
    expect(state()).toBe(EYEBROW_STATE.hidden);

    fire(peekMargin, true);
    fire(undefined, true);
    expect(state()).toBe(EYEBROW_STATE.play);

    fire(peekMargin, false);
    expect(state()).toBe(EYEBROW_STATE.play);
    fire(undefined, false);
    expect(state()).toBe(EYEBROW_STATE.hidden);

    fire(peekMargin, true);
    fire(undefined, true);
    expect(state()).toBe(EYEBROW_STATE.play);
  });
});
