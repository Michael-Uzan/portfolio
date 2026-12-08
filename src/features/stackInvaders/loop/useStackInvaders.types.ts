import type { GameStatus } from '../engine/game.types';
import type { useStackInvaders } from './useStackInvaders';

/** The slow-changing part of the game that React renders. */
export interface GameUi {
  status: GameStatus;
  score: number;
  hull: number;
  /** Tech names in kill order, added when their pill lands in the list. */
  unlocked: readonly string[];
  /** Bumped on restart so bug elements remount. */
  round: number;
  /** The visitor has shot in the running game (the start tap does not count); the shoot hint stays away, restarts included. */
  hasFired: boolean;
}

export type Game = ReturnType<typeof useStackInvaders>;
