import { describe, expect, it } from 'vitest';
import { lineTone, outputLineModes } from './replay.utils';

describe('lineTone', () => {
  it('tells the command, a passed check and plain output apart', () => {
    expect(lineTone('$ npm run demo')).toBe('command');
    expect(lineTone('  ✔ Recorded OBS-1')).toBe('ok');
    expect(lineTone('[step 1] read_file')).toBe('output');
  });
});

describe('outputLineModes', () => {
  it('shows every line but the command whole', () => {
    expect(outputLineModes(['$ go', 'a', 'b']).instantLines).toEqual(new Set([1, 2]));
  });
});
