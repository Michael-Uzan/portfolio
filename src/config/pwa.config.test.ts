import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PWA_MANIFEST, PWA_NAVIGATION_DENYLIST, PWA_PRECACHE } from './pwa.config';

const PNG_WIDTH_OFFSET = 16;
const PNG_HEIGHT_OFFSET = 20;
const MAX_SHORT_NAME_LENGTH = 12;
const BLACK = '#0a0a0a';

const page = new DOMParser().parseFromString(
  readFileSync(resolve(process.cwd(), 'index.html'), 'utf8'),
  'text/html',
);

describe('pwa manifest', () => {
  it('names the app', () => {
    expect(PWA_MANIFEST.name).toBe('Michael Uzan · AI Engineer');
    expect(PWA_MANIFEST.short_name).toBe('Michael Uzan');
    expect(PWA_MANIFEST.short_name?.length).toBeLessThanOrEqual(MAX_SHORT_NAME_LENGTH);
  });

  it('is standalone on black', () => {
    expect(PWA_MANIFEST.display).toBe('standalone');
    expect(PWA_MANIFEST.background_color).toBe(BLACK);
    expect(PWA_MANIFEST.theme_color).toBe(BLACK);
  });

  it('matches the theme-color meta in index.html', () => {
    const meta = page.querySelector('meta[name="theme-color"]')?.getAttribute('content');

    expect(PWA_MANIFEST.theme_color).toBe(meta);
  });

  it.each([
    ['pwa-192.png', 192, 'any'],
    ['pwa-512.png', 512, 'any'],
    ['pwa-maskable-512.png', 512, 'maskable'],
  ])('lists %s at %ipx and the file has that size', (file, size, purpose) => {
    const icon = PWA_MANIFEST.icons?.find((entry) => entry.src === file);
    const png = readFileSync(resolve(process.cwd(), 'public', file));

    expect(icon?.sizes).toBe(`${size}x${size}`);
    expect(icon?.type).toBe('image/png');
    expect(icon?.purpose).toBe(purpose);
    expect(png.readUInt32BE(PNG_WIDTH_OFFSET)).toBe(size);
    expect(png.readUInt32BE(PNG_HEIGHT_OFFSET)).toBe(size);
  });

  it('never precaches video', () => {
    expect(PWA_PRECACHE.globIgnores).toContain('**/*.mp4');
    expect(PWA_PRECACHE.globPatterns.join(' ')).not.toContain('mp4');
  });

  it.each(['/robots.txt', '/sitemap.xml', '/favicon.ico'])(
    'does not answer %s with index.html',
    (path) => {
      expect(PWA_NAVIGATION_DENYLIST.some((pattern) => pattern.test(path))).toBe(true);
    },
  );

  it.each(['/', '/projects/trello-clone', '/projects/hlid'])(
    'still answers %s with index.html',
    (path) => {
      expect(PWA_NAVIGATION_DENYLIST.some((pattern) => pattern.test(path))).toBe(false);
    },
  );
});
