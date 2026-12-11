import { describe, expect, it } from 'vitest';
import { qrPath } from './qrPath';

describe('qrPath', () => {
  it('draws one square per dark module of the code', () => {
    const { size, d } = qrPath('https://example.com/');
    expect(size).toBeGreaterThanOrEqual(21);
    expect(d.startsWith('M')).toBe(true);
    // Every square is "M x y h1 v1 h-1 z"; the three finder patterns alone hold well over 50 dark modules.
    expect(d.split('M').length - 1).toBeGreaterThan(50);
  });
});
