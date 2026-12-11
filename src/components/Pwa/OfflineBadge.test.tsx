import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PWA_TEXT } from '@/consts/pwa.consts';
import { OfflineBadge } from './OfflineBadge';

function stubServiceWorker(value: unknown): void {
  Object.defineProperty(navigator, 'serviceWorker', { value, configurable: true });
}

describe('OfflineBadge', () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'serviceWorker');
  });

  it('shows nothing before a worker is active', () => {
    stubServiceWorker({ ready: new Promise(() => undefined) });
    render(<OfflineBadge />);

    expect(screen.queryByText(/works offline/)).not.toBeInTheDocument();
  });

  it('shows the badge once ready, with no Install button yet', async () => {
    stubServiceWorker({ ready: Promise.resolve() });
    render(<OfflineBadge />);

    expect(await screen.findByText(/works offline/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: PWA_TEXT.install })).not.toBeInTheDocument();
  });

  it('shows Install when the browser offers it, and runs the prompt on click', async () => {
    stubServiceWorker({ ready: Promise.resolve() });
    render(<OfflineBadge />);
    await screen.findByText(/works offline/);
    const prompt = vi.fn(() => Promise.resolve());
    act(() => {
      window.dispatchEvent(
        Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
          prompt,
          userChoice: Promise.resolve({ outcome: 'dismissed' }),
        }),
      );
    });

    await userEvent.click(await screen.findByRole('button', { name: PWA_TEXT.install }));

    expect(prompt).toHaveBeenCalledTimes(1);
  });
});
