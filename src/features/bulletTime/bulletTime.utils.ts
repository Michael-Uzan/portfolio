import { introBlock, terminalBlocks } from '@/content/bulletTime';
import type { BulletTimeState, TerminalBlock } from '@/types/bulletTime.types';

export function createInitialState(intro: TerminalBlock): BulletTimeState {
  return { current: intro, stoppedIds: [], round: 0 };
}

/** Stops a bullet and moves the terminal to the next block. Stopping the same bullet twice is a no-op. */
export function stopBullet(
  state: BulletTimeState,
  bulletId: string,
  blocks: readonly TerminalBlock[],
): BulletTimeState {
  if (state.stoppedIds.includes(bulletId)) {
    return state;
  }
  const next = blocks[state.stoppedIds.length];
  if (!next) {
    return state;
  }

  return { ...state, current: next, stoppedIds: [...state.stoppedIds, bulletId] };
}

/** All bullets come back and the terminal starts over from the intro. */
export function respawn(state: BulletTimeState, intro: TerminalBlock): BulletTimeState {
  return { current: intro, stoppedIds: [], round: state.round + 1 };
}

export function isCleared(state: BulletTimeState, total: number): boolean {
  return state.stoppedIds.length >= total;
}

export type BulletTimeAction = { type: 'stop'; id: string } | { type: 'respawn' };

export function bulletTimeReducer(
  state: BulletTimeState,
  action: BulletTimeAction,
): BulletTimeState {
  if (action.type === 'stop') {
    return stopBullet(state, action.id, terminalBlocks);
  }

  return respawn(state, introBlock);
}

/**
 * Lines of command output: everything after a `$ command` line, up to and including the first
 * blank line. A real terminal prints these at once; only the command (and any closing text after
 * the blank line) is typed.
 */
export function outputLineIndexes(lines: readonly string[], prompt: string): ReadonlySet<number> {
  const output = new Set<number>();
  if (!lines[0]?.startsWith(prompt)) {
    return output;
  }
  for (let index = 1; index < lines.length; index += 1) {
    output.add(index);
    if (lines[index] === '') {
      break;
    }
  }

  return output;
}

/** A password-style line (only asterisks). It is shown on screen but skipped for screen readers. */
export function isMaskedLine(line: string): boolean {
  return /^\*+$/.test(line);
}
