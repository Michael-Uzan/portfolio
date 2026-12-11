import { act, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { LazyCardSheet, preloadCardSheet } from './LazyCardSheet';

vi.mock('./CardSheet', () => {
  throw new Error('chunk failed to load');
});

describe('LazyCardSheet', () => {
  it('leaves the page standing when the sheet cannot be downloaded', async () => {
    preloadCardSheet();
    render(
      <>
        <p>page</p>
        <Suspense fallback={<p>loading</p>}>
          <LazyCardSheet project={null} onClose={vi.fn()} onClosed={vi.fn()} />
        </Suspense>
      </>,
    );
    await act(() => vi.dynamicImportSettled());

    expect(screen.getByText('page')).toBeInTheDocument();
    expect(screen.queryByText('loading')).not.toBeInTheDocument();
  });
});
