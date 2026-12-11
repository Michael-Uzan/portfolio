import { describe, expect, it } from 'vitest';
import { isCommentLine } from './details.utils';

describe('isCommentLine', () => {
  it('matches lines that start with // or #', () => {
    expect(isCommentLine('  // note')).toBe(true);
    expect(isCommentLine('# head')).toBe(true);
  });

  it('ignores // and # inside a line, and empty lines', () => {
    expect(isCommentLine('"url": "https://x"')).toBe(false);
    expect(isCommentLine('a # b')).toBe(false);
    expect(isCommentLine('')).toBe(false);
  });
});
