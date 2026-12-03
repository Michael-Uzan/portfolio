import { describe, expect, it } from 'vitest';
import type { GameState } from '../engine/game.types';
import { applyEvents, initialUi } from './ui.utils';

function state(over: Partial<GameState> = {}): GameState {
  return {
    status: 'playing',
    bugs: [],
    lasers: [],
    score: 0,
    hull: 100,
    nextLaserId: 0,
    lastShotMs: 0,
    ...over,
  };
}

describe('applyEvents', () => {
  it('returns the same ui when nothing happened', () => {
    const ui = initialUi();
    expect(applyEvents(ui, state(), [])).toBe(ui);
  });

  it('copies score, hull and status from the engine', () => {
    const ui = applyEvents(initialUi(), state({ score: 300, hull: 66 }), [
      { type: 'shipHit', bugId: 'Git' },
    ]);
    expect(ui).toMatchObject({ score: 300, hull: 66, status: 'playing' });
  });

  it('shows failed at once', () => {
    expect(
      applyEvents(initialUi(), state({ status: 'failed', hull: 0 }), [{ type: 'failed' }]).status,
    ).toBe('failed');
  });

  it('keeps playing while the last name is still flying to the list', () => {
    expect(applyEvents(initialUi(), state({ status: 'won' }), [{ type: 'won' }]).status).toBe(
      'playing',
    );
  });
});
