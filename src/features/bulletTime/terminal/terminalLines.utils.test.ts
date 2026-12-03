import { describe, expect, it } from 'vitest';
import { isMaskedLine, outputLineIndexes, typedInputLineIndexes } from './terminalLines.utils';

describe('outputLineIndexes', () => {
  it('marks the lines after a command, up to and including the first blank line', () => {
    expect(outputLineIndexes(['$ cmd', 'a', 'b', '', 'closing'], '$ ')).toEqual(new Set([1, 2, 3]));
  });

  it('marks every line after the command when there is no blank line', () => {
    expect(outputLineIndexes(['$ cmd', 'a', 'b'], '$ ')).toEqual(new Set([1, 2]));
  });

  it('marks nothing for a block that is not a command', () => {
    expect(outputLineIndexes(['wake up', 'stop them'], '$ ')).toEqual(new Set());
  });
});

describe('isMaskedLine', () => {
  it.each(['*', '********'])('treats %s as a masked line', (line) => {
    expect(isMaskedLine(line)).toBe(true);
  });

  it.each(['', 'a*', '$ sudo', '2 * 3'])('does not treat "%s" as masked', (line) => {
    expect(isMaskedLine(line)).toBe(false);
  });
});

describe('typed input lines', () => {
  it('marks the masked lines, which the visitor "types"', () => {
    expect(typedInputLineIndexes(['$ sudo', 'password:', '****', 'ok'])).toEqual(new Set([2]));
  });

  it('marks nothing when there is no masked line', () => {
    expect(typedInputLineIndexes(['$ ls', 'a', 'b'])).toEqual(new Set());
  });

  it('is left out of the instant output lines', () => {
    const lines = ['$ sudo', 'password:', '****', 'ok', '', 'closing'];

    expect(outputLineIndexes(lines, '$ ')).toEqual(new Set([1, 3, 4]));
  });
});
