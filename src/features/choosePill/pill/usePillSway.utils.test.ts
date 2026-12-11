import gsap from 'gsap';
import { afterEach, describe, expect, it } from 'vitest';
import { PILL_SWAY } from '@/config/choosePill.config';
import { createSwayTween } from './usePillSway.utils';

const REST_DEG = 20;

function rotationOf(element: Element): number {
  return Number(gsap.getProperty(element, 'rotation'));
}

describe('createSwayTween', () => {
  afterEach(() => {
    gsap.globalTimeline.clear();
  });

  it('starts from the resting angle, so a picked pill never jumps', () => {
    const element = document.createElement('span');
    gsap.set(element, { rotation: REST_DEG });
    const sway = createSwayTween(element, REST_DEG, 0);
    sway.progress(0);

    expect(rotationOf(element)).toBeCloseTo(REST_DEG);
  });

  it('swings both ways around the resting angle', () => {
    const element = document.createElement('span');
    gsap.set(element, { rotation: REST_DEG });
    const sway = createSwayTween(element, REST_DEG, 0);
    const angles = [0.1, 0.25, 0.5, 0.75, 0.9].map((point) => {
      sway.progress(point);

      return rotationOf(element);
    });

    expect(Math.min(...angles)).toBeLessThan(REST_DEG - PILL_SWAY.rotateDeg / 2);
    expect(Math.max(...angles)).toBeGreaterThan(REST_DEG + PILL_SWAY.rotateDeg / 2);
  });
});
