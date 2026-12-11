import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { REDUCED_MOTION_QUERY } from '@/config/breakpoints.config';
import { mockMatchMedia } from './matchMedia';

// GSAP's ScrollTrigger calls matchMedia when it registers at import time, before any beforeEach runs.
mockMatchMedia([REDUCED_MOTION_QUERY]);

// jsdom has no pointer capture; vaul's Drawer calls it on pointerdown and throws an uncaught error.
Element.prototype.setPointerCapture = () => undefined;
Element.prototype.releasePointerCapture = () => undefined;
// jsdom has no scrollIntoView; a project page's screenshot tiles scroll the hero into view.
Element.prototype.scrollIntoView = () => undefined;

// Default: reduced motion on, desktop off → static layout, no GSAP in jsdom.
// jsdom has no scrollTo; React Router's ScrollRestoration calls it.
// jsdom has no canvas either; returning null mirrors a browser without 2D support (and silences
// jsdom's "not implemented" error).
beforeEach(() => {
  mockMatchMedia([REDUCED_MOTION_QUERY]);
  vi.stubGlobal('scrollTo', vi.fn());
  // The site is reachable unless a test says otherwise (useOnlineStatus probes with a HEAD request).
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response(null, { status: 200 }))),
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
