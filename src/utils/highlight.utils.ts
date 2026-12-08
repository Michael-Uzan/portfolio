import type { TextSegment } from '@/types/highlight.types';

/** Splits `a **b** c` into plain and highlighted pieces. */
export function splitHighlights(text: string): TextSegment[] {
  return text
    .split('**')
    .map((piece, index) => ({ text: piece, highlight: index % 2 === 1 }))
    .filter((segment) => segment.text !== '');
}
