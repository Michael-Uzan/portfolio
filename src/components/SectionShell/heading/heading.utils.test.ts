import { describe, expect, it } from 'vitest';
import { splitHalfStyle } from './heading.utils';

describe('splitHalfStyle', () => {
  it('colours and clips the half without a glow when the glow is 0', () => {
    expect(splitHalfStyle('red', 'inset(0 0 50% 0)', 0)).toEqual({
      color: 'red',
      clipPath: 'inset(0 0 50% 0)',
      textShadow: 'none',
    });
  });

  it('glows in its own colour', () => {
    expect(splitHalfStyle('red', 'none', 6).textShadow).toBe('0 0 6px red');
  });
});
