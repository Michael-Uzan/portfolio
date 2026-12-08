import { renderHook } from '@testing-library/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { describe, expect, it, vi } from 'vitest';
import { useRefreshOnFontLoad } from './useRefreshOnFontLoad';

function stubFonts() {
  const fonts = new EventTarget();
  Object.defineProperty(document, 'fonts', { configurable: true, value: fonts });

  return fonts;
}

describe('useRefreshOnFontLoad', () => {
  it('re-measures scroll triggers when a font finishes loading, until unmounted', () => {
    const fonts = stubFonts();
    const refresh = vi.spyOn(ScrollTrigger, 'refresh').mockImplementation(() => {});
    const { unmount } = renderHook(() => {
      useRefreshOnFontLoad();
    });

    fonts.dispatchEvent(new Event('loadingdone'));
    expect(refresh).toHaveBeenCalledTimes(1);

    unmount();
    fonts.dispatchEvent(new Event('loadingdone'));
    expect(refresh).toHaveBeenCalledTimes(1);
  });
});
