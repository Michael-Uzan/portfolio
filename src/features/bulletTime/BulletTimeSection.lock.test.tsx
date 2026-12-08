import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BULLET_LOCK, TAP_HINT } from '@/config/bulletTime.config';
import { tapHintLabels } from '@/content/bulletTime';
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
  const hint = () => document.querySelector<HTMLElement>('[data-tap-hint]');

  it('is absent while typing, then appears at once on the center cluster', () => {
    render(<BulletTimeSection />);

    expect(hint()).toBeNull();

    finishTyping();

    expect(hint()?.closest('[data-group]')).toHaveAttribute(
      'data-group',
      GROUPS[TAP_HINT.slotIndex]?.id,
    );
  });

  const hintedGroup = () => hint()?.closest('[data-group]')?.getAttribute('data-group');
  const groupAt = (slot: number) => {
    const button = document.querySelector<HTMLElement>(`[data-group="${GROUPS[slot]?.id}"]`);
    if (!button) {
      throw new Error('no such group');
    }

    return button;
  };
  const [secondSlot, fallbackSlot] = TAP_HINT.secondSlotIndexes;

  it('moves to a second cluster after the first stop, with its own label', () => {
    render(<BulletTimeSection />);
    finishTyping();
    fireEvent.click(groupAt(TAP_HINT.slotIndex));

    expect(hint()).toBeNull();

    finishTyping();

    expect(hintedGroup()).toBe(GROUPS[secondSlot]?.id);
    expect(hint()).toHaveTextContent(tapHintLabels.again);
  });

  it('uses the fallback cluster when the visitor already stopped the second one', () => {
    render(<BulletTimeSection />);
    finishTyping();
    fireEvent.click(groupAt(secondSlot));
    finishTyping();

    expect(hintedGroup()).toBe(GROUPS[fallbackSlot]?.id);
  });

  it('is gone for good after the second stop', () => {
    render(<BulletTimeSection />);
    finishTyping();
    fireEvent.click(firstBullet());
    finishTyping();
    fireEvent.click(firstBullet());
    finishTyping();

    expect(hint()).toBeNull();
  });
});
