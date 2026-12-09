import { describe, expect, it } from 'vitest';
import { decimalsOf, formatCount } from './countUp.utils';

describe('decimalsOf', () => {
  it('counts the digits after the point', () => {
    expect(decimalsOf(28)).toBe(0);
    expect(decimalsOf(0.11)).toBe(2);
    expect(decimalsOf(1.5)).toBe(1);
  });
});

describe('formatCount', () => {
  it('keeps the decimals of the target', () => {
    expect(formatCount(0.1, 2)).toBe('0.10');
    expect(formatCount(28, 0)).toBe('28');
  });
});
