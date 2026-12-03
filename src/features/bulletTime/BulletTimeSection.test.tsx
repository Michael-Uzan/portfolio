import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { terminalBlocks } from '@/content/bulletTime';
import { GROUPS } from './bullets/bulletGroups';
import { BulletTimeSection } from './BulletTimeSection';

function firstBullet(): HTMLElement {
  const [first] = screen.getAllByRole('button', { name: /stop bullet/i });
  if (!first) {
    throw new Error('no bullet left');
  }

  return first;
}

describe('BulletTimeSection', () => {
  it('renders one bullet per terminal block and the intro', () => {
    render(<BulletTimeSection />);

    expect(screen.getAllByRole('button', { name: /stop bullet/i })).toHaveLength(GROUPS.length);
    expect(screen.getAllByText(/wake up, visitor/)).not.toHaveLength(0);
  });

  it('prints the next block and hides the stopped bullet', () => {
    render(<BulletTimeSection />);
    fireEvent.click(firstBullet());

    expect(screen.getAllByText('$ whoami')).not.toHaveLength(0);
    expect(screen.getAllByRole('button', { name: /stop bullet/i })).toHaveLength(GROUPS.length - 1);
  });

  it('does not stop a bullet on a press alone', () => {
    render(<BulletTimeSection />);
    fireEvent.pointerDown(firstBullet());

    expect(screen.queryByText('$ whoami')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /stop bullet/i })).toHaveLength(GROUPS.length);
  });

  it('does not stop a bullet when the press turns into a scroll', () => {
    render(<BulletTimeSection />);
    const bullet = firstBullet();
    fireEvent.pointerDown(bullet);
    fireEvent.pointerCancel(bullet);

    expect(screen.queryByText('$ whoami')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /stop bullet/i })).toHaveLength(GROUPS.length);
  });

  it('counts a press followed by a click as a single stop', () => {
    render(<BulletTimeSection />);
    const bullet = firstBullet();
    fireEvent.pointerDown(bullet);
    fireEvent.click(bullet);
    fireEvent.click(bullet);

    expect(screen.queryByText('$ cat role.txt')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /stop bullet/i })).toHaveLength(GROUPS.length - 1);
  });

  it('shows every block in order as the bullets are stopped', () => {
    render(<BulletTimeSection />);
    for (const block of terminalBlocks) {
      fireEvent.click(firstBullet());

      expect(screen.getAllByText(block.lines[0] ?? '').length).toBeGreaterThan(0);
    }
  });

  it('is tagged for outline rain rabbits and shows a peeking eyebrow rabbit', () => {
    const { container } = render(<BulletTimeSection />);

    expect(container.querySelector('section')).toHaveAttribute('data-rain-rabbit', 'both');
    expect(container.querySelector('.eyebrow-peek')).not.toBeNull();
  });
});
