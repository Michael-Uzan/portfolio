import gsap from 'gsap';
import { describe, expect, it, vi } from 'vitest';
import { decodeTweenVars } from './decodeTween';

describe('decodeTweenVars', () => {
  it('scrubs with scroll when given scroll positions', () => {
    const trigger = document.createElement('canvas');
    const vars = decodeTweenVars({ start: 'top bottom', end: 'top top' }, trigger, vi.fn());

    expect(vars.scrollTrigger).toMatchObject({ trigger, start: 'top bottom', end: 'top top' });
    expect(vars.duration).toBeUndefined();
  });

  it('runs on time, with no ScrollTrigger, when given a duration', () => {
    const vars = decodeTweenVars(
      { durationS: 1.2, delayS: 0.5 },
      document.createElement('canvas'),
      vi.fn(),
    );

    expect(vars.scrollTrigger).toBeUndefined();
    expect(vars.duration).toBe(1.2);
    expect(vars.delay).toBe(0.5);
  });

  it('is clear once its duration has run', () => {
    const draw = vi.fn();
    const state = { progress: 0 };
    const tween = gsap.to(
      state,
      decodeTweenVars({ durationS: 1 }, document.createElement('canvas'), draw),
    );
    tween.progress(1);

    expect(state.progress).toBe(1);
    expect(draw).toHaveBeenCalled();
    tween.kill();
  });
});
