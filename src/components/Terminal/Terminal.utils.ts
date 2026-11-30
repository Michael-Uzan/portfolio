import type { TextSegment } from './Terminal.types';

/** Splits a line into plain and highlighted parts for the given phrases (case-insensitive). */
export function splitHighlights(line: string, highlights: readonly string[]): TextSegment[] {
  if (!line) {
    return [];
  }
  const phrases = highlights.filter(Boolean);
  if (phrases.length === 0) {
    return [{ text: line, highlight: false }];
  }
  const escaped = phrases.map((phrase) => phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const parts = line.split(new RegExp(`(${escaped.join('|')})`, 'i'));
  const lower = phrases.map((phrase) => phrase.toLowerCase());

  return parts
    .filter((part) => part !== '')
    .map((part) => ({ text: part, highlight: lower.includes(part.toLowerCase()) }));
}
