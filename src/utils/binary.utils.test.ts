import { describe, expect, it } from 'vitest';
import { binaryDigits } from './binary.utils';

describe('binaryDigits', () => {
  it('alternates starting with 1', () => {
    expect(binaryDigits(5)).toBe('10101');
  });

  it('is empty for 0', () => {
    expect(binaryDigits(0)).toBe('');
  });
});
