import { afterEach, describe, expect, it, vi } from 'vitest';
import { stubClipboard } from '@/test/clipboard';
import { copyText } from './clipboard.utils';

describe('copyText', () => {
  afterEach(() => {
    stubClipboard(undefined);
  });

  it('writes the text and reports success', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    stubClipboard(writeText);

    await expect(copyText('a@b.c')).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith('a@b.c');
  });

  it('reports failure when there is no clipboard', async () => {
    stubClipboard(undefined);

    await expect(copyText('a@b.c')).resolves.toBe(false);
  });

  it('reports failure when the write is refused', async () => {
    stubClipboard(() => Promise.reject(new Error('denied')));

    await expect(copyText('a@b.c')).resolves.toBe(false);
  });
});
