import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockMatchMedia } from '@/test/matchMedia';
import { FOOTER } from './footer.config';
import { FOOTER_QUOTE_SENTENCES } from './footer.consts';
import { spoonBend } from './footer.utils';
import { FooterQuote } from './FooterQuote';

const QUOTE = FOOTER_QUOTE_SENTENCES.join(' ');

function visibleText(): string {
  return screen
    .getAllByTestId('quote-glyph')
    .map((glyph) => glyph.textContent)
    .join('');
}

const REAL_LETTERS = QUOTE.replaceAll(' ', '');

describe('FooterQuote', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('is a button named by the whole quote', () => {
    render(<FooterQuote />);

    expect(screen.getByRole('button', { name: QUOTE })).toBeInTheDocument();
  });

  it('shows the real letters at once with reduced motion', () => {
    render(<FooterQuote />);

    expect(visibleText()).toBe(REAL_LETTERS);
  });

  it('decodes from glyphs into the quote when in view', () => {
    vi.useFakeTimers();
    mockMatchMedia([]);
    render(<FooterQuote />);

    act(() => {
      vi.advanceTimersByTime(FOOTER.quote.stepMs);
    });
    expect(visibleText()).not.toBe(REAL_LETTERS);

    act(() => {
      vi.advanceTimersByTime(FOOTER.quote.stepMs * (QUOTE.length + 1));
    });
    expect(visibleText()).toBe(REAL_LETTERS);
  });

  it('survives a hover and a tap', () => {
    mockMatchMedia([]);
    render(<FooterQuote />);
    const button = screen.getByRole('button', { name: QUOTE });

    fireEvent.pointerEnter(button, { pointerType: 'mouse' });
    fireEvent.click(button);

    expect(button).toBeInTheDocument();
  });
});

describe('spoonBend', () => {
  const bend = { depthPx: 10, tiltDeg: 20 };

  it('keeps the ends in place and sags most in the middle', () => {
    expect(spoonBend(0, 5, bend).y).toBeCloseTo(0);
    expect(spoonBend(2, 5, bend).y).toBeCloseTo(10);
    expect(spoonBend(4, 5, bend).y).toBeCloseTo(0);
  });

  it('tilts letters along the curve', () => {
    expect(spoonBend(0, 5, bend).rotation).toBeCloseTo(20);
    expect(spoonBend(2, 5, bend).rotation).toBeCloseTo(0);
    expect(spoonBend(4, 5, bend).rotation).toBeCloseTo(-20);
  });

  it('leaves a single letter alone', () => {
    expect(spoonBend(0, 1, bend)).toEqual({ y: 0, rotation: 0 });
  });
});
