import { describe, expect, it } from 'vitest';
import { FALL } from '@/config/rabbit.config';
import { measureBand } from './journeyStage.utils';

function boxed(top: number, bottom: number, left: number, width: number): HTMLElement {
  const element = document.createElement('div');
  element.getBoundingClientRect = () =>
    ({ top, bottom, left, width, height: bottom - top, right: left + width }) as DOMRect;

  return element;
}

describe('measureBand', () => {
  it('takes the top from the heading and left/width from the letters', () => {
    const scene = boxed(100, 900, 20, 720);
    const header = boxed(150, 260, 0, 800);
    const letters = boxed(200, 260, 120, 300);

    expect(measureBand(letters, header, scene)).toEqual({
      top: 50,
      bottom: 160 + FALL.sizePx,
      left: 100,
      width: 300,
    });
  });
});
