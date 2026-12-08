import { describe, expect, it } from 'vitest';
import { splitHighlights } from './highlight.utils';

describe('splitHighlights', () => {
  it('marks the text between double stars', () => {
    expect(splitHighlights('I build **agents** daily')).toEqual([
      { text: 'I build ', highlight: false },
      { text: 'agents', highlight: true },
      { text: ' daily', highlight: false },
    ]);
  });

  it('drops empty pieces around a leading or trailing highlight', () => {
    expect(splitHighlights('**a** b **c**').map((segment) => segment.text)).toEqual([
      'a',
      ' b ',
      'c',
    ]);
  });
});
