import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { BeforeInstallPromptEvent } from '@/types/pwa.types';
import { useInstallPrompt } from './useInstallPrompt';

function promptEvent(outcome: 'accepted' | 'dismissed' = 'accepted'): BeforeInstallPromptEvent {
  return Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt: vi.fn(() => Promise.resolve()),
    userChoice: Promise.resolve({ outcome }),
  });
}

function fire(event: Event): void {
  act(() => {
    window.dispatchEvent(event);
  });
}

describe('useInstallPrompt', () => {
  it('cannot install until the browser offers it', () => {
    const { result } = renderHook(() => useInstallPrompt());

    expect(result.current.canInstall).toBe(false);
  });

  it('can install after beforeinstallprompt, and suppresses the browser bar', () => {
    const { result } = renderHook(() => useInstallPrompt());
    const event = promptEvent();

    fire(event);

    expect(result.current.canInstall).toBe(true);
    expect(event.defaultPrevented).toBe(true);
  });

  it('install() shows the saved prompt', () => {
    const { result } = renderHook(() => useInstallPrompt());
    const event = promptEvent();
    fire(event);

    act(() => {
      result.current.install();
    });

    expect(event.prompt).toHaveBeenCalledTimes(1);
  });

  it.each(['accepted', 'dismissed'] as const)('hides after the prompt is %s', async (outcome) => {
    const { result } = renderHook(() => useInstallPrompt());
    fire(promptEvent(outcome));

    await act(async () => {
      result.current.install();
      await Promise.resolve();
    });

    expect(result.current.canInstall).toBe(false);
  });

  it('hides on appinstalled', () => {
    const { result } = renderHook(() => useInstallPrompt());
    fire(promptEvent());

    fire(new Event('appinstalled'));

    expect(result.current.canInstall).toBe(false);
  });
});
