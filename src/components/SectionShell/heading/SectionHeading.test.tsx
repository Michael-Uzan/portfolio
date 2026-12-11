import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  EYEBROW_DECODE_GLYPHS,
  EYEBROW_TRAIL_BITS,
  EYEBROW_ZAP_BITS,
} from '@/config/rabbit.config';
import { EYEBROW_RABBIT, EYEBROW_STATE } from '@/consts/rabbit.consts';
import { mockMatchMedia } from '@/test/matchMedia';
import { SectionHeading } from './SectionHeading';

const HEADING = { id: 'demo-title', eyebrow: '// demo', title: 'DEMO TITLE' };

function rabbitState(container: HTMLElement): string | null {
  return container.querySelector('[data-eyebrow-rabbit]')?.getAttribute('data-state') ?? null;
}

describe('SectionHeading', () => {
  it('renders the eyebrow and the h2 with its id', () => {
    render(<SectionHeading {...HEADING} />);
    expect(screen.getByText('// demo')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'DEMO TITLE' })).toHaveAttribute(
      'id',
      'demo-title',
    );
  });

  it('splits the title into a left and a right colour, read once', () => {
    const split = { left: 'rgb(255, 0, 0)', right: 'rgb(0, 0, 255)' };
    render(<SectionHeading {...HEADING} titleSplit={split} />);

    const heading = screen.getByRole('heading', { level: 2, name: 'DEMO TITLE' });
    const halves = [...heading.querySelectorAll<HTMLElement>('[data-title-half]')];
    expect(halves.map((half) => half.style.color)).toEqual([split.left, split.right]);
    expect(halves[1]).toHaveAttribute('aria-hidden', 'true');
  });

  it('splits the eyebrow the same way', () => {
    const split = { left: 'rgb(255, 0, 0)', right: 'rgb(0, 0, 255)' };
    render(<SectionHeading {...HEADING} titleSplit={split} />);

    const eyebrow = screen.getAllByText('// demo')[0]?.closest('p');
    const halves = [...(eyebrow?.querySelectorAll<HTMLElement>('[data-title-half]') ?? [])];
    expect(halves.map((half) => half.style.color)).toEqual([split.left, split.right]);
  });

  it('has no rabbit unless asked', () => {
    const { container } = render(<SectionHeading {...HEADING} />);
    expect(container.querySelector('[data-eyebrow-rabbit]')).toBeNull();
  });

  it.each(Object.values(EYEBROW_RABBIT))(
    'reduced motion: %s rabbit shows its end state, hidden from screen readers',
    (rabbit) => {
      const { container } = render(<SectionHeading {...HEADING} rabbit={rabbit} />);
      expect(rabbitState(container)).toBe(EYEBROW_STATE.rest);
      expect(
        container.querySelector('[data-eyebrow-rabbit]')?.closest('[aria-hidden="true"]'),
      ).not.toBeNull();
    },
  );

  it('trail rabbit drops one hidden bit per configured step', () => {
    const { container } = render(<SectionHeading {...HEADING} rabbit={EYEBROW_RABBIT.trail} />);
    const bits = container.querySelectorAll('.eyebrow-trail-bit');

    expect(bits).toHaveLength(EYEBROW_TRAIL_BITS.length);
    expect(bits[0]?.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('decode rabbit flickers through each configured glyph', () => {
    const { container } = render(<SectionHeading {...HEADING} rabbit={EYEBROW_RABBIT.decode} />);
    const glyphs = container.querySelectorAll('.eyebrow-decode-glyph');

    expect(glyphs).toHaveLength(EYEBROW_DECODE_GLYPHS.length);
    expect(glyphs[0]?.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('zap rabbit has a bug to shoot and one bit per burst direction', () => {
    const { container } = render(<SectionHeading {...HEADING} rabbit={EYEBROW_RABBIT.zap} />);

    expect(container.querySelector('.eyebrow-zap-bug')).not.toBeNull();
    expect(container.querySelectorAll('.eyebrow-zap-bit')).toHaveLength(EYEBROW_ZAP_BITS.length);
  });

  describe('with motion', () => {
    beforeEach(() => {
      mockMatchMedia([]);
    });

    it.each(Object.values(EYEBROW_RABBIT))(
      '%s rabbit plays once the heading is in view',
      (rabbit) => {
        const { container } = render(<SectionHeading {...HEADING} rabbit={rabbit} />);
        expect(rabbitState(container)).toBe(EYEBROW_STATE.play);
      },
    );
  });
});
