import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockMatchMedia } from '@/test/matchMedia';
import { FOOTER } from './footer.config';
import { FOOTER_SIGN_OFF } from './footer.consts';
import { FooterSignOff } from './FooterSignOff';

function visibleText(): string {
  return screen.getByTestId('sign-off-visible').textContent;
}

describe('FooterSignOff', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('gives screen readers the whole line', () => {
    render(<FooterSignOff />);

    expect(screen.getByText(FOOTER_SIGN_OFF, { selector: '.sr-only' })).toBeInTheDocument();
  });

  it('shows the whole line at once with reduced motion', () => {
    render(<FooterSignOff />);

    expect(visibleText()).toBe(FOOTER_SIGN_OFF);
  });

  it('types the line out when in view', () => {
    vi.useFakeTimers();
    mockMatchMedia([]);
    render(<FooterSignOff />);
    expect(visibleText()).toBe('');

    for (let i = 0; i <= FOOTER_SIGN_OFF.length; i++) {
      act(() => {
        vi.advanceTimersByTime(FOOTER.signOff.startDelayMs + FOOTER.signOff.charDelayMs);
      });
    }

    expect(visibleText()).toBe(FOOTER_SIGN_OFF);
  });
});
