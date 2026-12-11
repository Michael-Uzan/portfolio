import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PWA_TIMING } from '@/config/pwa.config';
import { PWA_TEXT } from '@/consts/pwa.consts';
import { ConnectionMessage } from './ConnectionMessage';

function setOnline(online: boolean): void {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online);
  act(() => {
    window.dispatchEvent(new Event(online ? 'online' : 'offline'));
  });
}

type ObserverCallback = (entries: { isIntersecting: boolean }[]) => void;
let reportFooter: ObserverCallback | undefined;

function stubFooterObserver(): void {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: ObserverCallback) {
        reportFooter = callback;
      }

      observe = vi.fn();
      disconnect = vi.fn();
    },
  );
}

const renderMessage = (): ReturnType<typeof render> => {
  const footerRef = { current: document.createElement('footer') };

  return render(<ConnectionMessage footerRef={footerRef} />);
};

function advance(ms: number): void {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe('ConnectionMessage', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    stubFooterObserver();
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('keeps an empty polite live region while online from the start', () => {
    renderMessage();
    const region = screen.getByRole('status');

    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(region).toBeEmptyDOMElement();
  });

  it('starts in lost when navigator.onLine is false', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    renderMessage();

    expect(screen.getByRole('status')).toHaveTextContent(PWA_TEXT.lost);
  });

  it('announces reconnected, then hides after the fade', () => {
    renderMessage();
    setOnline(false);
    expect(screen.getByRole('status')).toHaveTextContent(PWA_TEXT.lost);

    setOnline(true);
    expect(screen.getByRole('status')).toHaveTextContent(PWA_TEXT.reconnected);

    advance(PWA_TIMING.reconnectedMs);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('a drop during the reconnected fade stays lost', () => {
    renderMessage();
    setOnline(false);
    setOnline(true);
    advance(PWA_TIMING.reconnectedMs / 2);
    setOnline(false);
    advance(PWA_TIMING.reconnectedMs);

    expect(screen.getByRole('status')).toHaveTextContent(PWA_TEXT.lost);
  });

  it('a second return inside the first fade is not hidden by the first timer', () => {
    renderMessage();
    setOnline(false);
    setOnline(true);
    advance(PWA_TIMING.reconnectedMs / 2);
    setOnline(false);
    advance(100);
    setOnline(true);
    // Past the first return's deadline, before the second one's.
    advance(PWA_TIMING.reconnectedMs / 2);

    expect(screen.getByRole('status')).toHaveTextContent(PWA_TEXT.reconnected);
  });

  it('steps aside while the footer is on screen, but is still announced', () => {
    renderMessage();
    setOnline(false);
    const message = screen.getByText(PWA_TEXT.lost);
    expect(message).not.toHaveClass('sr-only');

    act(() => {
      reportFooter?.([{ isIntersecting: true }]);
    });
    expect(screen.getByText(PWA_TEXT.lost)).toHaveClass('sr-only');

    act(() => {
      reportFooter?.([{ isIntersecting: false }]);
    });
    expect(screen.getByText(PWA_TEXT.lost)).not.toHaveClass('sr-only');
  });
});
