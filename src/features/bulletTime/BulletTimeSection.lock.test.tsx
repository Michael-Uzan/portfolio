import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BULLET_LOCK, TAP_HINT } from '@/config/bulletTime.config';
import { GROUPS } from './bullets/bulletGroups';
import { BulletTimeSection } from './BulletTimeSection';

// The real terminal finishes at once under reduced motion; this one finishes when the test says so.
vi.mock('./terminal/BulletTimeTerminal', () => ({
  BulletTimeTerminal: ({ onTypingDone }: { onTypingDone: () => void }) => (
    <button type="button" onClick={onTypingDone}>
      finish typing
    </button>
  ),
}));

function firstBullet(): HTMLElement {
  const [first] = screen.getAllByRole('button', { name: /stop bullet/i });
  if (!first) {
    throw new Error('no bullet left');
  }

  return first;
}

function finishTyping(): void {
  fireEvent.click(screen.getByRole('button', { name: 'finish typing' }));
}

function bulletCount(): number {
  return screen.getAllByRole('button', { name: /stop bullet/i }).length;
}

describe('BulletTimeSection typing lock', () => {
  it('ignores clicks while the terminal types, and accepts them once it is done', () => {
    render(<BulletTimeSection />);
    fireEvent.click(firstBullet());

    expect(firstBullet()).toHaveAttribute('aria-disabled', 'true');
    expect(bulletCount()).toBe(GROUPS.length);

    finishTyping();

    expect(firstBullet()).toHaveAttribute('aria-disabled', 'false');
    fireEvent.click(firstBullet());

    expect(bulletCount()).toBe(GROUPS.length - 1);
  });

  it('locks again while the next block types', () => {
    render(<BulletTimeSection />);
    finishTyping();
    fireEvent.click(firstBullet());

    expect(firstBullet()).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(firstBullet());

    expect(bulletCount()).toBe(GROUPS.length - 1);
  });

  it('keeps the field bright during the intro, and dims it while a later block types', () => {
    render(<BulletTimeSection />);

    expect(firstBullet().parentElement).toHaveStyle({ opacity: '1' });

    finishTyping();
    fireEvent.click(firstBullet());

    expect(firstBullet().parentElement).toHaveStyle({
      opacity: String(BULLET_LOCK.dimmedOpacity),
    });
  });
});

describe('BulletTimeSection tap hint', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const hint = () => document.querySelector<HTMLElement>('[data-tap-hint]');

  it('is absent while typing, then appears on the center cluster after the idle delay', () => {
    render(<BulletTimeSection />);

    expect(hint()).toBeNull();

    finishTyping();

    expect(hint()?.closest('[data-group]')).toHaveAttribute(
      'data-group',
      GROUPS[TAP_HINT.slotIndex]?.id,
    );
    expect(hint()).toHaveStyle({ opacity: '0' });

    act(() => {
      vi.advanceTimersByTime(TAP_HINT.idleDelayMs);
    });

    expect(hint()).toHaveStyle({ opacity: '1' });
  });

  it('is gone after the first stop, even when the next block finishes typing', () => {
    render(<BulletTimeSection />);
    finishTyping();
    fireEvent.click(firstBullet());

    expect(hint()).toBeNull();

    finishTyping();

    expect(hint()).toBeNull();
  });
});
