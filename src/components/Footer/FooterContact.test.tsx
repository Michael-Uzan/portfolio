import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTACT_EMAIL, REPO_URL } from '@/consts/links.consts';
import { COPY } from '@/config/copy.config';
import { SOCIAL_LINKS } from '@/consts/links.consts';
import { FooterContact } from './FooterContact';

const MARGIN_MS = 100;

function setClipboard(value: unknown) {
  Object.defineProperty(navigator, 'clipboard', { value, configurable: true });
}

async function clickCopy() {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Copy email' }));
    await Promise.resolve();
  });
}

function liveText(): string {
  return screen.getByRole('status').textContent;
}

describe('FooterContact', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setClipboard({ writeText: vi.fn(() => Promise.resolve()) });
  });

  afterEach(() => {
    vi.useRealTimers();
    setClipboard(undefined);
  });

  it('shows the email and the LinkedIn handle as links', () => {
    render(<FooterContact />);

    expect(screen.getByRole('link', { name: CONTACT_EMAIL })).toHaveAttribute(
      'href',
      `mailto:${CONTACT_EMAIL}`,
    );
    const linkedin = screen.getByRole('link', { name: 'in/michael-uzan-dev' });
    expect(linkedin).toHaveAttribute(
      'href',
      SOCIAL_LINKS.find((link) => link.label === 'LinkedIn')?.href,
    );
    expect(linkedin).toHaveAttribute('target', '_blank');
    expect(linkedin).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('shows the GitHub profile as a link', () => {
    render(<FooterContact />);

    const github = screen.getByRole('link', { name: 'github.com/Michael-Uzan' });
    expect(github).toHaveAttribute('href', 'https://github.com/Michael-Uzan');
    expect(github).toHaveAttribute('target', '_blank');
    expect(github).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('links to the repo of this site', () => {
    render(<FooterContact />);

    const source = screen.getByRole('link', { name: '> enter the git source' });
    expect(source).toHaveAttribute('href', REPO_URL);
    expect(source).toHaveAttribute('target', '_blank');
    expect(source).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('says copied, then clears after a moment', async () => {
    render(<FooterContact />);

    await clickCopy();
    expect(liveText()).toBe('> copied');

    act(() => {
      vi.advanceTimersByTime(COPY.copiedMs);
    });
    expect(liveText()).toBe('');
  });

  it('restarts the timer on a second copy', async () => {
    render(<FooterContact />);

    await clickCopy();
    act(() => {
      vi.advanceTimersByTime(COPY.copiedMs - MARGIN_MS);
    });
    await clickCopy();
    act(() => {
      vi.advanceTimersByTime(MARGIN_MS * 2);
    });

    expect(liveText()).toBe('> copied');
  });

  it('says copy failed without a clipboard', async () => {
    setClipboard(undefined);
    render(<FooterContact />);

    await clickCopy();

    expect(liveText()).toBe('> copy failed');
  });
});
