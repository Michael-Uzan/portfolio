import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { COPY } from '@/config/copy.config';
import { COPY_STATUS } from '@/consts/copy.consts';
import { stubClipboard } from '@/test/clipboard';
import { useCopyStatus } from './useCopyStatus';

const MARGIN_MS = 100;

async function flush(): Promise<void> {
  await act(async () => {
    await Promise.resolve();
  });
}

describe('useCopyStatus', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    stubClipboard(() => Promise.resolve());
  });

  afterEach(() => {
    vi.useRealTimers();
    stubClipboard(undefined);
  });

  it('reports copied, then idle after copiedMs', async () => {
    const { result } = renderHook(() => useCopyStatus());
    act(() => {
      result.current.copy('x');
    });
    await flush();
    expect(result.current.status).toBe(COPY_STATUS.copied);

    act(() => {
      vi.advanceTimersByTime(COPY.copiedMs);
    });
    expect(result.current.status).toBe(COPY_STATUS.idle);
  });

  it('restarts the timer on a second copy', async () => {
    const { result } = renderHook(() => useCopyStatus());
    act(() => {
      result.current.copy('x');
    });
    await flush();
    act(() => {
      vi.advanceTimersByTime(COPY.copiedMs - MARGIN_MS);
      result.current.copy('y');
    });
    await flush();
    act(() => {
      vi.advanceTimersByTime(COPY.copiedMs - MARGIN_MS);
    });
    expect(result.current.status).toBe(COPY_STATUS.copied);
  });

  it('reports failed without a clipboard', async () => {
    stubClipboard(undefined);
    const { result } = renderHook(() => useCopyStatus());
    act(() => {
      result.current.copy('x');
    });
    await flush();
    expect(result.current.status).toBe(COPY_STATUS.failed);
  });

  it('report sets a status that also clears after copiedMs', () => {
    const { result } = renderHook(() => useCopyStatus());
    act(() => {
      result.current.report(COPY_STATUS.copied);
    });
    expect(result.current.status).toBe(COPY_STATUS.copied);

    act(() => {
      vi.advanceTimersByTime(COPY.copiedMs);
    });
    expect(result.current.status).toBe(COPY_STATUS.idle);
  });
});
