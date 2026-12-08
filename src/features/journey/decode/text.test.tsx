import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DECODE, TYPING } from '@/config/textEffects.config';
import { DecodeText } from '@/components/TextEffects/DecodeText';
import { TunnelTitle } from './TunnelTitle';
import { TypedText } from '@/components/TextEffects/TypedText';

describe('journey text effects', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('DecodeText shows the real text at rest', () => {
    render(<DecodeText text="Intel" play={false} />);
    expect(screen.getByText('Intel')).toBeInTheDocument();
  });

  it('DecodeText scrambles visually, keeps the real text for screen readers, then settles', () => {
    const { container } = render(<DecodeText text="Intel" play />);
    act(() => {
      vi.advanceTimersByTime(DECODE.stepMs);
    });
    expect(container.querySelector('.sr-only')).toHaveTextContent('Intel');
    expect(container.querySelector('[aria-hidden="true"]')).not.toHaveTextContent('Intel');

    act(() => {
      vi.advanceTimersByTime(DECODE.stepMs * 5);
    });
    expect(container.querySelector('.sr-only')).toBeNull();
    expect(screen.getByText('Intel')).toBeInTheDocument();
  });

  it('TypedText types from empty when playing', () => {
    const { container } = render(<TypedText text="wake" play />);
    expect(container.querySelector('[aria-hidden="true"]')?.textContent).toBe('');

    act(() => {
      vi.advanceTimersByTime(TYPING.charMs * 2);
    });
    expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent('wa');

    act(() => {
      vi.advanceTimersByTime(TYPING.charMs * 2);
    });
    expect(container).toHaveTextContent('wake');
    expect(container.querySelector('.sr-only')).toBeNull();
  });

  it('TypedText shows everything at once when not playing', () => {
    render(<TypedText text="wake" play={false} />);
    expect(screen.getByText('wake')).toBeInTheDocument();
  });

  it('TunnelTitle has one hidden cell per letter and the real title for screen readers', () => {
    const { container } = render(<TunnelTitle text="DECODE MY" lettersRef={null} />);
    const letters = container.querySelector('[data-tunnel-title]');

    expect(letters).toHaveAttribute('aria-hidden', 'true');
    expect(letters?.children).toHaveLength(9);
    expect(container.querySelector('.sr-only')).toHaveTextContent('DECODE MY');
  });
});
