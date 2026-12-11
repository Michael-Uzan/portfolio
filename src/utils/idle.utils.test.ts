import { afterEach, describe, expect, it, vi } from 'vitest';
import { whenPageIdle } from './idle.utils';

function setReadyState(state: DocumentReadyState): void {
  vi.spyOn(document, 'readyState', 'get').mockReturnValue(state);
}

describe('whenPageIdle', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('waits for the page load, then for an idle moment', () => {
    const idle = vi.fn((callback: () => void) => {
      callback();
    });
    vi.stubGlobal('requestIdleCallback', idle);
    setReadyState('loading');
    const callback = vi.fn();

    whenPageIdle(callback);
    expect(callback).not.toHaveBeenCalled();

    window.dispatchEvent(new Event('load'));
    expect(idle).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('goes straight to the idle moment when the page already loaded', () => {
    vi.stubGlobal('requestIdleCallback', (callback: () => void) => {
      callback();
    });
    setReadyState('complete');
    const callback = vi.fn();

    whenPageIdle(callback);

    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('falls back to a timer where requestIdleCallback is missing (Safari)', () => {
    vi.useFakeTimers();
    vi.stubGlobal('requestIdleCallback', undefined);
    setReadyState('complete');
    const callback = vi.fn();

    whenPageIdle(callback);
    expect(callback).not.toHaveBeenCalled();
    vi.runAllTimers();

    expect(callback).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
