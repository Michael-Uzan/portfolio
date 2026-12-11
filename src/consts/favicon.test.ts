import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const APPLE_SIZE = 180;
const ICO_SIZES = [16, 32, 48];
const PNG_WIDTH_OFFSET = 16;
const PNG_HEIGHT_OFFSET = 20;
const ICO_TYPE_OFFSET = 2;
const ICO_COUNT_OFFSET = 4;
const ICO_ICON_TYPE = 1;

const page = new DOMParser().parseFromString(
  readFileSync(resolve(process.cwd(), 'index.html'), 'utf8'),
  'text/html',
);

function publicFile(href: string): Buffer {
  return readFileSync(resolve(process.cwd(), 'public', href.replace(/^\//, '')));
}

function linkHref(selector: string): string {
  return page.querySelector(selector)?.getAttribute('href') ?? '';
}

describe('favicons', () => {
  it('links an svg icon drawn with paths, no font or text', () => {
    const svg = publicFile(linkHref('link[rel="icon"][type="image/svg+xml"]')).toString('utf8');

    expect(svg).toContain('<path');
    expect(svg).not.toContain('<text');
    expect(svg).not.toContain('font-face');
  });

  it('links an ico with the 16, 32 and 48 px sizes', () => {
    const ico = publicFile(linkHref('link[rel="icon"][sizes="48x48"]'));

    expect(ico.readUInt16LE(ICO_TYPE_OFFSET)).toBe(ICO_ICON_TYPE);
    expect(ico.readUInt16LE(ICO_COUNT_OFFSET)).toBe(ICO_SIZES.length);
  });

  it('links a 180 px apple touch icon', () => {
    const png = publicFile(linkHref('link[rel="apple-touch-icon"]'));

    expect(png.readUInt32BE(PNG_WIDTH_OFFSET)).toBe(APPLE_SIZE);
    expect(png.readUInt32BE(PNG_HEIGHT_OFFSET)).toBe(APPLE_SIZE);
  });
});
