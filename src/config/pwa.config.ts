import type { ManifestOptions } from 'vite-plugin-pwa';
import { PWA_APP_NAME, PWA_SHORT_NAME } from '../consts/pwa.consts.ts';

const BLACK = '#0a0a0a';

/** Imported by `vite.config.ts`, so it uses relative imports (the `@/` alias is not available there). */
export const PWA_MANIFEST: Partial<ManifestOptions> = {
  name: PWA_APP_NAME,
  short_name: PWA_SHORT_NAME,
  display: 'standalone',
  start_url: '/',
  background_color: BLACK,
  theme_color: BLACK,
  icons: [
    { src: 'pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};

/** Everything built is cached on the first visit except video: autoplaying demos would cost every visitor. */
export const PWA_PRECACHE = {
  globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,webp,avif,ico,woff2,webmanifest}'],
  globIgnores: ['**/*.mp4'],
};

/** Timing for the connection message. */
export const PWA_TIMING = {
  reconnectedMs: 3000,
  /** A second stale-chunk failure inside this window is not reloaded again (no loop); later ones are. */
  staleChunkWindowMs: 60_000,
} as const;

/** Paths with a file extension (robots.txt, sitemap.xml) are real files, never the app's index.html. */
export const PWA_NAVIGATION_DENYLIST: readonly RegExp[] = [/\.[a-z0-9]+$/i];

/**
 * `navigator.onLine` is only a hint: it stays true on Wi-Fi without internet, and DevTools' Offline switch
 * does not reach pages loaded after it. So the site also asks itself. The URL carries a query so the
 * service worker (which only answers exact precached URLs) lets the request reach the network.
 */
export const PWA_PROBE = { url: '/favicon.svg', timeoutMs: 4000, retryMs: 5000 } as const;
