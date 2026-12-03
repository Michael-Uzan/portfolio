import { introBlock, terminalBlocks } from '@/content/bulletTime';
import type { BulletTimeState, TerminalBlock } from '@/types/bulletTime.types';
import { BULLET_ACTION } from './bulletTime.consts';
import type { BulletTimeAction } from './bulletTime.types';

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

export function bulletTimeReducer(
  state: BulletTimeState,
  action: BulletTimeAction,
): BulletTimeState {
  if (action.type === BULLET_ACTION.stop) {
    return stopBullet(state, action.id, terminalBlocks);
  }

  return respawn(state, introBlock);
}
