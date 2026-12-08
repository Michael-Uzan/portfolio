import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { stack } from '@/content/stack';
import { mockMatchMedia } from '@/test/matchMedia';
import { StackInvadersSection } from './StackInvadersSection';

describe('StackInvadersSection', () => {
  it('reduced motion: no game, the grouped stack instead', () => {
    render(<StackInvadersSection />);
    expect(screen.getByText("Motion is off. Here's the stack.")).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(stack.length);
    expect(screen.queryByRole('button', { name: /fire/i })).not.toBeInTheDocument();
  });

  describe('with motion', () => {
    beforeEach(() => {
      mockMatchMedia([]);
      // The loop is not under test here; keep it from running.
      vi.stubGlobal(
        'requestAnimationFrame',
        vi.fn(() => 1),
      );
      vi.stubGlobal('cancelAnimationFrame', vi.fn());
    });

    it('shows the title, the start overlay and an empty list', () => {
      render(<StackInvadersSection />);
      expect(
        screen.getByRole('heading', { name: 'EXTERMINATE THE STACK BUGS' }),
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /wake up, visitor/i })).toBeInTheDocument();
      expect(screen.getByText(`0/${stack.length}`)).toBeInTheDocument();
    });

    it('starting removes the overlay and enables the arena', () => {
      render(<StackInvadersSection />);
      fireEvent.click(screen.getByRole('button', { name: /wake up, visitor/i }));
      expect(screen.queryByRole('button', { name: /wake up, visitor/i })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: /fire/i })).toBeEnabled();
    });

    it('starting moves focus to the arena', () => {
      render(<StackInvadersSection />);
      fireEvent.click(screen.getByRole('button', { name: /wake up, visitor/i }));
      expect(screen.getByRole('button', { name: /fire/i })).toHaveFocus();
    });

    const hint = () => document.querySelector('[data-shoot-hint]');
    const start = () => {
      fireEvent.click(screen.getByRole('button', { name: /wake up, visitor/i }));
    };
    const shoot = () => {
      fireEvent.click(screen.getByRole('button', { name: /fire/i }));
    };

    it('shows the finger and zone before the start, without a label', () => {
      render(<StackInvadersSection />);
      expect(hint()).toBeInTheDocument();
      expect(hint()).not.toHaveTextContent(/shoot/i);
    });

    it('keeps the hint after the start, now saying to shoot, until the first shot', () => {
      render(<StackInvadersSection />);
      start();
      expect(hint()).toHaveTextContent('click to shoot');
      shoot();
      expect(hint()).not.toBeInTheDocument();
    });

    it('fires on the very first tap, and keeps the hint for the next one', () => {
      let frame: FrameRequestCallback | null = null;
      vi.stubGlobal(
        'requestAnimationFrame',
        vi.fn((callback: FrameRequestCallback) => {
          frame = callback;

          return 1;
        }),
      );
      render(<StackInvadersSection />);
      start();
      act(() => {
        frame?.(performance.now());
      });
      expect(document.querySelector('[data-laser]:not([hidden])')).not.toBeNull();
      expect(hint()).toHaveTextContent('click to shoot');
    });

    it('puts the bugs in the arena before the start', () => {
      render(<StackInvadersSection />);
      const bug = screen
        .getByRole('button', { name: /fire/i })
        .querySelector<HTMLElement>(':scope > div:has(> .si-bug-body)');
      expect(bug?.style.left).not.toBe('-50%');
    });

    it('does not bring the hint back after a restart', () => {
      let frame: FrameRequestCallback | null = null;
      vi.stubGlobal(
        'requestAnimationFrame',
        vi.fn((callback: FrameRequestCallback) => {
          frame = callback;

          return 1;
        }),
      );
      render(<StackInvadersSection />);
      start();
      shoot();
      const failure = () => screen.queryByText('SYSTEM FAILURE');
      const from = performance.now();
      for (let ms = 0; ms < 200_000 && !failure(); ms += 50) {
        act(() => {
          frame?.(from + ms);
        });
      }
      fireEvent.click(screen.getByRole('button', { name: /follow the white rabbit/i }));
      expect(hint()).not.toBeInTheDocument();
    });

    it('is tagged for rain rabbits and has a hopping eyebrow rabbit', () => {
      const { container } = render(<StackInvadersSection />);
      expect(container.querySelector('section')).toHaveAttribute('data-rain-rabbit', 'both');
      expect(container.querySelector('.eyebrow-hop')).not.toBeNull();
    });
  });
});
