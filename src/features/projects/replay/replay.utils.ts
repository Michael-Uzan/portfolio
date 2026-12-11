import type { LineModes } from '@/components/Terminal/Terminal.types';
import { LINE_TONE, REPLAY_MARK } from '../projects.consts';
import type { LineTone } from '../projects.types';

export function lineTone(line: string): LineTone {
  if (line.startsWith(REPLAY_MARK.command)) {
    return LINE_TONE.command;
  }

  return line.includes(REPLAY_MARK.ok) ? LINE_TONE.ok : LINE_TONE.output;
}

/** Every line but the first command appears whole, like program output. */
export function outputLineModes(lines: readonly string[]): LineModes {
  return {
    instantLines: new Set(
      lines.flatMap((line, index) => (lineTone(line) === LINE_TONE.command ? [] : [index])),
    ),
  };
}
