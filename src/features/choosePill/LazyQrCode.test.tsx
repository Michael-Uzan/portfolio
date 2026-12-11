import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { choosePill } from '@/content/choosePill';
import { ShareActions } from './ShareActions';

vi.mock('./QrCode', () => {
  throw new Error('chunk failed to load');
});

describe('LazyQrCode', () => {
  it('leaves the share card working when the code cannot be downloaded', async () => {
    const { container } = render(<ShareActions onCopy={vi.fn()} onShow={vi.fn()} />);

    await waitFor(() => {
      expect(container.querySelector('figure > [aria-hidden="true"]')).toBeNull();
    });
    expect(screen.getByRole('button', { name: choosePill.actions.copyLink })).toBeInTheDocument();
  });
});
