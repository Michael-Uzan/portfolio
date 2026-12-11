import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { useOfflineReady } from './useOfflineReady';

function stubServiceWorker(value: unknown): void {
  Object.defineProperty(navigator, 'serviceWorker', { value, configurable: true });
}

describe('useOfflineReady', () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'serviceWorker');
  });

  it('is false before the worker is ready, true after', async () => {
    let activate: () => void = () => undefined;
    stubServiceWorker({
      ready: new Promise<void>((resolve) => {
        activate = resolve;
      }),
    });
    const { result } = renderHook(() => useOfflineReady());

    expect(result.current).toBe(false);
    activate();
    await waitFor(() => {
      expect(result.current).toBe(true);
    });
  });

  it('is false without throwing when service workers are unsupported', () => {
    stubServiceWorker(undefined);
    const { result } = renderHook(() => useOfflineReady());

    expect(result.current).toBe(false);
  });
});
