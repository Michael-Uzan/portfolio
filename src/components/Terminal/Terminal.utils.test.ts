import { describe, expect, it } from 'vitest';
import { splitHighlights } from './Terminal.utils';

describe('splitHighlights', () => {
  it('returns the whole line when nothing matches', () => {
    expect(splitHighlights('hello', ['rabbit'])).toEqual([{ text: 'hello', highlight: false }]);
  });

  it('marks the matched phrase', () => {
    expect(splitHighlights('Follow the white rabbit.', ['white rabbit'])).toEqual([
      { text: 'Follow the ', highlight: false },
      { text: 'white rabbit', highlight: true },
      { text: '.', highlight: false },
    ]);
  });

  it('marks a partially typed phrase prefix only when complete', () => {
    expect(splitHighlights('Follow the white', ['white rabbit'])).toEqual([
      { text: 'Follow the white', highlight: false },
    ]);
  });

  it('handles empty lines and no highlights', () => {
    expect(splitHighlights('', ['x'])).toEqual([]);
    expect(splitHighlights('abc', [])).toEqual([{ text: 'abc', highlight: false }]);
  });
});
