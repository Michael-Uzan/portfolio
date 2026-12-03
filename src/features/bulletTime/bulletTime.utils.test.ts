import { describe, expect, it } from 'vitest';
import { introBlock, terminalBlocks } from '@/content/bulletTime';
import { GROUPS } from './bullets/bulletGroups';
import { createInitialState, isCleared, respawn, stopBullet } from './bulletTime.utils';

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
