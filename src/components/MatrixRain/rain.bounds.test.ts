import { afterEach, describe, expect, it } from 'vitest';
import { measureBounds } from './rain.utils';

describe('measureBounds', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('uses the home section height for the dense rain', () => {
    document.body.innerHTML = '<section data-rain-home></section>';
    const home = document.querySelector('section');
    Object.defineProperty(home, 'offsetHeight', { value: 800 });

    expect(measureBounds().home).toBe(800);
  });

  it('has no dense rain on a page without the home section (project pages, 404)', () => {
    expect(measureBounds().home).toBe(0);
  });
});
