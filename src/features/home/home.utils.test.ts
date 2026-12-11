import { describe, expect, it } from 'vitest';
import { HOME_FLUID } from '@/config/home.config';
import { HOME_FLUID_VARS } from './home.styles';
import { fluidHeightSize } from './home.utils';

/** Evaluates the svh-linear part of a fluid size at a given screen height. */
function sizeAt(css: string, heightPx: number): number {
  const [, intercept, svh] = /calc\((-?[\d.]+)px \+ (-?[\d.]+)svh\)/.exec(css) ?? [];

  return Number(intercept) + (Number(svh) * heightPx) / 100;
}

describe('fluidHeightSize', () => {
  const size = { min: 40, max: 80 };
  const css = fluidHeightSize(size);

  it('hits min at the short end and max at the tall end', () => {
    expect(sizeAt(css, HOME_FLUID.fromHeightPx)).toBeCloseTo(size.min, 1);
    expect(sizeAt(css, HOME_FLUID.toHeightPx)).toBeCloseTo(size.max, 1);
  });

  it('clamps between min and max', () => {
    expect(css).toMatch(/^clamp\(40px, .+, 80px\)$/);
  });

  it('caps by width when maxVw is given', () => {
    expect(fluidHeightSize({ ...size, maxVw: 20 })).toMatch(/^min\(clamp\(.+\), 20vw\)$/);
  });
});

describe('HOME_FLUID_VARS', () => {
  it('has one CSS variable per configured size', () => {
    const names = Object.keys(HOME_FLUID.sizes).map((name) => `--home-${name}`);

    expect(Object.keys(HOME_FLUID_VARS)).toEqual(names);
  });
});
