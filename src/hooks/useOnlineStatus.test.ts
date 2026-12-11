import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PWA_PROBE } from '@/config/pwa.config';
import { useOnlineStatus } from './useOnlineStatus';

function setOnline(online: boolean): void {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online);
  window.dispatchEvent(new Event(online ? 'online' : 'offline'));
}

function unreachable(): Promise<Response> {
  return Promise.reject(new TypeError('Failed to fetch'));
}

function reachable(): Promise<Response> {
  return Promise.resolve(new Response(null, { status: 200 }));
}

describe('useOnlineStatus', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('reads navigator.onLine', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const { result } = renderHook(() => useOnlineStatus());

    expect(result.current).toBe(false);
  });

  it('follows the offline and online events', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
    const { result } = renderHook(() => useOnlineStatus());

    act(() => {
      setOnline(false);
    });
    expect(result.current).toBe(false);

    act(() => {
      setOnline(true);
    });
    expect(result.current).toBe(true);
  });

  it('is offline when the browser says online but the site cannot be reached', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
    vi.mocked(fetch).mockImplementation(unreachable);
    const { result } = renderHook(() => useOnlineStatus());

    await waitFor(() => {
      expect(result.current).toBe(false);
    });
  });

  it('probes the site with a cache-busted HEAD request', async () => {
    renderHook(() => useOnlineStatus());

    await waitFor(() => {
      expect(fetch).toHaveBeenCalled();
    });
    const [url, init] = vi.mocked(fetch).mock.calls[0] ?? [];
    expect(url).toEqual(expect.stringMatching(new RegExp(`^${PWA_PROBE.url}\\?ping=`)));
    expect(init).toMatchObject({ method: 'HEAD', cache: 'no-store' });
  });

  it('keeps checking while unreachable and recovers on its own', async () => {
    vi.useFakeTimers();
    vi.mocked(fetch).mockImplementationOnce(unreachable);
    const { result } = renderHook(() => useOnlineStatus());
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(result.current).toBe(false);

    vi.mocked(fetch).mockImplementation(reachable);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(PWA_PROBE.retryMs);
    });

    expect(result.current).toBe(true);
  });

  it('checks again when the browser reports online', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
    vi.mocked(fetch).mockImplementationOnce(unreachable);
    const { result } = renderHook(() => useOnlineStatus());
    await waitFor(() => {
      expect(result.current).toBe(false);
    });

    vi.mocked(fetch).mockImplementation(reachable);
    act(() => {
      window.dispatchEvent(new Event('online'));
    });

    await waitFor(() => {
      expect(result.current).toBe(true);
    });
  });
});
