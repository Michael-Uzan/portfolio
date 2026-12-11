import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { projects } from '@/content/projects/projects';
import { SITE_URL } from '@/consts/links.consts';

const sitemap = readFileSync(resolve(process.cwd(), 'public', 'sitemap.xml'), 'utf8');

function tagValues(tag: string): string[] {
  return [...sitemap.matchAll(new RegExp(`<${tag}>(.*?)</${tag}>`, 'g'))].map(
    (match) => match[1] ?? '',
  );
}

describe('sitemap.xml', () => {
  it('lists the home page and every project page', () => {
    const expected = [
      SITE_URL,
      ...projects.map((project) => `${SITE_URL}projects/${project.slug}`),
    ];

    expect(tagValues('loc')).toEqual(expected);
  });

  it('gives every url a lastmod date', () => {
    const dates = tagValues('lastmod');

    expect(dates).toHaveLength(tagValues('loc').length);
    dates.forEach((date) => {
      expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });
});
