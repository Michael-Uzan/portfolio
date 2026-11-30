import { describe, expect, it } from 'vitest';
import { introBlock, terminalBlocks } from '@/content/bulletTime';
import { GROUPS } from './bulletGroups';
import {
  createInitialState,
  isCleared,
  isMaskedLine,
  outputLineIndexes,
  respawn,
  stopBullet,
  typedInputLineIndexes,
} from './bulletTime.utils';

const initial = createInitialState(introBlock);

describe('stopBullet', () => {
  it('shows the blocks in order, one per stopped bullet', () => {
    const first = stopBullet(initial, 'a', terminalBlocks);
    const second = stopBullet(first, 'b', terminalBlocks);

    expect(first.current).toBe(terminalBlocks[0]);
    expect(second.current).toBe(terminalBlocks[1]);
    expect(second.stoppedIds).toEqual(['a', 'b']);
  });

  it('ignores a bullet that is already stopped', () => {
    const once = stopBullet(initial, 'a', terminalBlocks);

    expect(stopBullet(once, 'a', terminalBlocks)).toBe(once);
  });

  it('does nothing once every block was shown', () => {
    const all = terminalBlocks.reduce(
      (state, _block, index) => stopBullet(state, `b${index}`, terminalBlocks),
      initial,
    );

    expect(stopBullet(all, 'extra', terminalBlocks)).toBe(all);
  });
});

describe('respawn', () => {
  it('brings the bullets back and resets the terminal to the intro', () => {
    const all = terminalBlocks.reduce(
      (state, _block, index) => stopBullet(state, `b${index}`, terminalBlocks),
      initial,
    );
    const next = respawn(all, introBlock);

    expect(isCleared(all, terminalBlocks.length)).toBe(true);
    expect(next.stoppedIds).toEqual([]);
    expect(next.round).toBe(1);
    expect(next.current).toBe(introBlock);
  });
});

describe('bullet groups', () => {
  it('has exactly one group per terminal block', () => {
    expect(GROUPS).toHaveLength(terminalBlocks.length);
  });
});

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
