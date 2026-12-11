import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { choosePill } from '@/content/choosePill';
import { ShareActions } from './ShareActions';

// Its own file: the lazy QR chunk must not be loaded yet when the test starts.
describe('ShareActions', () => {
  it('holds the QR box open at its final size while the code loads', async () => {
    const { container } = render(<ShareActions onCopy={vi.fn()} onShow={vi.fn()} />);

    expect(screen.queryByRole('img', { name: choosePill.actions.qrLabel })).not.toBeInTheDocument();
    expect(container.querySelector('figure > [aria-hidden="true"]')).toHaveClass('size-24');

    expect(await screen.findByRole('img', { name: choosePill.actions.qrLabel })).toHaveClass(
      'size-24',
    );
    expect(container.querySelector('figure > div')).toBeNull();
  });
});
