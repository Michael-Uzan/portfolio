import { describe, expect, it } from 'vitest';
import { HOME_FADE } from '../home.config';
import { applyHomeFade } from './useHomeFade.utils';

function setup() {
  const content = document.createElement('div');
  const veil = document.createElement('div');

  return { content, veil };
}

describe('applyHomeFade', () => {
  it('leaves Home untouched at rest, with no filter at all', () => {
    const { content, veil } = setup();

    applyHomeFade(content, veil, 0);

    expect(content.style.opacity).toBe('1');
    expect(content.style.filter).toBe('');
    expect(veil.style.opacity).toBe('0');
  });

  it('blurs and fades the content as the veil darkens', () => {
    const { content, veil } = setup();

    applyHomeFade(content, veil, 0.5);

    expect(content.style.opacity).toBe('0.5');
    expect(content.style.filter).toBe(`blur(${HOME_FADE.maxBlurPx / 2}px)`);
    expect(veil.style.opacity).toBe('0.5');
  });

  it('is fully black at the end', () => {
    const { content, veil } = setup();

    applyHomeFade(content, veil, 1);

    expect(content.style.opacity).toBe('0');
    expect(veil.style.opacity).toBe('1');
  });
});
