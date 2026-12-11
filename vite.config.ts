/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { PWA_MANIFEST, PWA_NAVIGATION_DENYLIST, PWA_PRECACHE } from './src/config/pwa.config.ts';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // 'prompt' with no prompt UI: a new worker waits until every tab closes (no skipWaiting).
      registerType: 'prompt',
      injectRegister: false,
      manifest: PWA_MANIFEST,
      workbox: {
        ...PWA_PRECACHE,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [...PWA_NAVIGATION_DENYLIST],
        cleanupOutdatedCaches: true,
        // The first install has no older version to break, so the worker controls the tab that
        // installed it (offline works without a reload). Updates still wait: no skipWaiting.
        clientsClaim: true,
      },
    }),
  ],
  build: {
    // These two must not need their own request (see index.css). Everything else keeps Vite's default.
    assetsInlineLimit: (filePath) =>
      /(bebas-neue|vt323)-.*\.woff2$/.test(filePath) ? true : undefined,
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/test/**', 'src/components/ui/**'],
      reporter: ['text-summary', 'html'],
    },
  },
});
