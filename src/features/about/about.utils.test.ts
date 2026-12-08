import { describe, expect, it } from 'vitest';
import { percentValue } from './about.utils';

describe('percentValue', () => {
  it('reads a whole percentage', () => {
    expect(percentValue('60%')).toBe(60);
  });

  it('is null for anything else', () => {
    expect(percentValue('agents')).toBeNull();
    expect(percentValue('60% less')).toBeNull();
  });
});
