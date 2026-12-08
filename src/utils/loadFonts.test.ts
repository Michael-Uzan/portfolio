import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadFonts } from './loadFonts';

describe('loadFonts', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(document, 'fonts');
  });

  function stubFonts(load: (font: string) => Promise<unknown>) {
    Object.defineProperty(document, 'fonts', { configurable: true, value: { load } });
  }

  it('asks the browser for every family', async () => {
    const load = vi.fn(() => Promise.resolve([]));
    stubFonts(load);

    await loadFonts(['Bebas Neue', 'VT323']);

    expect(load.mock.calls).toEqual([['1em "Bebas Neue"'], ['1em "VT323"']]);
  });

  it('resolves when a font fails, so the page still renders', async () => {
    stubFonts(() => Promise.reject(new Error('decode failed')));

    await expect(loadFonts(['VT323'])).resolves.toBeUndefined();
  });
});
