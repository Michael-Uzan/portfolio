import { describe, expect, it } from 'vitest';
import { applyScrollFade } from './useScrollFade.utils';

const MAX_BLUR_PX = 8;

function setup() {
  const content = document.createElement('div');
  const veil = document.createElement('div');

  return { content, veil };
}

describe('applyScrollFade', () => {
  it('leaves the section untouched at rest, with no filter at all', () => {
    const { content, veil } = setup();

    applyScrollFade([content], veil, 0, MAX_BLUR_PX);

    expect(content.style.opacity).toBe('1');
    expect(content.style.filter).toBe('');
    expect(veil.style.opacity).toBe('0');
  });

  it('blurs and fades the content as the veil darkens', () => {
    const { content, veil } = setup();

    applyScrollFade([content], veil, 0.5, MAX_BLUR_PX);

    expect(content.style.opacity).toBe('0.5');
    expect(content.style.filter).toBe(`blur(${MAX_BLUR_PX / 2}px)`);
    expect(veil.style.opacity).toBe('0.5');
  });

  it('is fully black at the end', () => {
    const { content, veil } = setup();

    applyScrollFade([content], veil, 1, MAX_BLUR_PX);

    expect(content.style.opacity).toBe('0');
    expect(veil.style.opacity).toBe('1');
  });
});

describe('applyScrollFade with several layers', () => {
  it('fades every layer together', () => {
    const { content, veil } = setup();
    const photo = document.createElement('div');

    applyScrollFade([photo, content], veil, 0.5, MAX_BLUR_PX);

    expect(photo.style.filter).toBe(`blur(${MAX_BLUR_PX / 2}px)`);
    expect(content.style.filter).toBe(`blur(${MAX_BLUR_PX / 2}px)`);
  });
});
