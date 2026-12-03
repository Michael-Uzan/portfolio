/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MATRIX_GREEN } from './colors';
import { FONT_STACK } from './fonts';

// Read from disk: Vitest runs with `css: false`, so a `?raw` import comes back empty.
const css = readFileSync('src/theme/theme.css', 'utf8');

function cssVar(name: string): string | undefined {
  return new RegExp(`--${name}:\\s*([^;]+);`).exec(css)?.[1]?.trim();
}

describe('theme', () => {
  it('mirrors the green scale from theme.css', () => {
    expect(MATRIX_GREEN).toEqual({
      bright: cssVar('color-matrix-bright'),
      base: cssVar('color-matrix'),
      dim: cssVar('color-matrix-dim'),
      deep: cssVar('color-matrix-deep'),
    });
  });

  it('mirrors the font stacks from theme.css', () => {
    expect(FONT_STACK.mono).toBe(cssVar('font-mono'));
  });
});
