import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { profile } from '@/content/profile';
import { SOCIAL_LINKS, SITE_URL } from '@/consts/links.consts';
import { SEO } from '@/consts/seo.consts';

const MAX_GOOGLE_DESCRIPTION = 160;
const MAX_SHARE_DESCRIPTION = 110;
const IMAGE_WIDTH = '1200';
const IMAGE_HEIGHT = '630';

const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
const page = new DOMParser().parseFromString(html, 'text/html');
const title = `${profile.name} · ${profile.headline}`;
const imageUrl = `${SITE_URL.replace(/\/$/, '')}${SEO.imagePath}`;

function metaName(name: string): string | null {
  return page.querySelector(`meta[name="${name}"]`)?.getAttribute('content') ?? null;
}

function metaProperty(property: string): string | null {
  return page.querySelector(`meta[property="${property}"]`)?.getAttribute('content') ?? null;
}

describe('index.html head', () => {
  it('has the title name · headline', () => {
    expect(page.title).toBe(title);
  });

  it('has the Google description, within its length', () => {
    expect(metaName('description')).toBe(SEO.description);
    expect(SEO.description.length).toBeLessThanOrEqual(MAX_GOOGLE_DESCRIPTION);
  });

  it('has the share description on og and twitter, within its length', () => {
    expect(metaProperty('og:description')).toBe(SEO.shareDescription);
    expect(metaName('twitter:description')).toBe(SEO.shareDescription);
    expect(SEO.shareDescription.length).toBeLessThanOrEqual(MAX_SHARE_DESCRIPTION);
  });

  it('has the title on og and twitter', () => {
    expect(metaProperty('og:title')).toBe(title);
    expect(metaName('twitter:title')).toBe(title);
  });

  it('has the share image with size, type and alt', () => {
    expect(metaProperty('og:image')).toBe(imageUrl);
    expect(metaName('twitter:image')).toBe(imageUrl);
    expect(metaProperty('og:image:width')).toBe(IMAGE_WIDTH);
    expect(metaProperty('og:image:height')).toBe(IMAGE_HEIGHT);
    expect(metaProperty('og:image:type')).toBe('image/jpeg');
    expect(metaProperty('og:image:alt')).toBe(SEO.imageAlt);
    expect(metaName('twitter:image:alt')).toBe(SEO.imageAlt);
  });

  it('has url, site, locale, card, author and robots', () => {
    expect(metaProperty('og:url')).toBe(SITE_URL);
    expect(page.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(SITE_URL);
    expect(metaProperty('og:site_name')).toBe(profile.name);
    expect(metaProperty('og:locale')).toBe(SEO.locale);
    expect(metaName('twitter:card')).toBe('summary_large_image');
    expect(metaName('author')).toBe(profile.name);
    expect(metaName('robots')).toBe('index, follow');
  });

  it('does not mention the old mechanical-engineering line', () => {
    expect(html.toLowerCase()).not.toContain('mechanical');
    expect(html).not.toContain('Intel');
  });

  it('has valid Person JSON-LD', () => {
    const script = page.querySelector('script[type="application/ld+json"]');
    const data = JSON.parse(script?.textContent ?? '{}') as Record<string, unknown>;

    expect(data['@type']).toBe('Person');
    expect(data.name).toBe(profile.name);
    expect(data.jobTitle).toBe(profile.headline);
    expect(data.url).toBe(SITE_URL);
    expect(data.sameAs).toEqual(SOCIAL_LINKS.map((link) => link.href));
  });
});
