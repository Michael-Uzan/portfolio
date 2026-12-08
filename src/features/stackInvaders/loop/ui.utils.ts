import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { GAME_STATUS } from '../engine/game.consts';
import type { GameEvent, GameState } from '../engine/game.types';
import type { GameUi } from './useStackInvaders.types';

export function initialUi(round = 0): GameUi {
  return {
    status: GAME_STATUS.ready,
    score: 0,
    hull: STACK_INVADERS.hullMax,
    unlocked: [],
    round,
    hasFired: false,
  };
}

export function showsShootHint(ui: GameUi): boolean {
  return ui.status === GAME_STATUS.ready || (ui.status === GAME_STATUS.playing && !ui.hasFired);
}

/** Engine 'won' is shown later, after the last name lands in the list. */
export function applyEvents(ui: GameUi, state: GameState, events: readonly GameEvent[]): GameUi {
  if (events.length === 0) {
    return ui;
  }
  const status = state.status === GAME_STATUS.won ? GAME_STATUS.playing : state.status;

  return { ...ui, status, score: state.score, hull: state.hull };
}
