import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PWA_TIMING } from '@/config/pwa.config';
import { reloadOnceOnStaleChunk } from './staleChunk.utils';

function preloadError(): Event {
  return new Event('vite:preloadError', { cancelable: true });
}

describe('reloadOnceOnStaleChunk', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('reloads and marks the session on the first stale chunk', () => {
    const reload = vi.fn();
    const event = preloadError();

    reloadOnceOnStaleChunk(event, sessionStorage, reload);

    expect(reload).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
  });

  it('reloads at most once per session', () => {
    const reload = vi.fn();
    const second = preloadError();

    reloadOnceOnStaleChunk(preloadError(), sessionStorage, reload);
    reloadOnceOnStaleChunk(second, sessionStorage, reload);

    expect(reload).toHaveBeenCalledTimes(1);
    // The second failure is left to the route error boundary.
    expect(second.defaultPrevented).toBe(false);
  });

  it('reloads again for a later deploy, once the window has passed', () => {
    const reload = vi.fn();
    const start = 1_000_000;

    reloadOnceOnStaleChunk(preloadError(), sessionStorage, reload, start);
    reloadOnceOnStaleChunk(
      preloadError(),
      sessionStorage,
      reload,
      start + PWA_TIMING.staleChunkWindowMs,
    );

    expect(reload).toHaveBeenCalledTimes(2);
  });
});
