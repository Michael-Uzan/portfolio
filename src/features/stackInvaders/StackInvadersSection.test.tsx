import { fireEvent, render, screen } from '@testing-library/react';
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

    it('is tagged for rain rabbits and has a hopping eyebrow rabbit', () => {
      const { container } = render(<StackInvadersSection />);
      expect(container.querySelector('section')).toHaveAttribute('data-rain-rabbit', 'both');
      expect(container.querySelector('.eyebrow-hop')).not.toBeNull();
    });
  });
});
