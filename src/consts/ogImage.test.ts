import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SEO } from '@/consts/seo.consts';

const MIN_BYTES = 10_000;
const MAX_BYTES = 150_000;

function publicFile(path: string): string {
  return resolve(process.cwd(), 'public', path.replace(/^\//, ''));
}

describe('share image', () => {
  it('exists and is neither a blank frame nor too heavy', () => {
    const { size } = statSync(publicFile(SEO.imagePath));

    expect(size).toBeGreaterThan(MIN_BYTES);
    expect(size).toBeLessThan(MAX_BYTES);
  });

  it('replaces the old image', () => {
    expect(existsSync(publicFile('og-image.jpg'))).toBe(false);
  });
});
