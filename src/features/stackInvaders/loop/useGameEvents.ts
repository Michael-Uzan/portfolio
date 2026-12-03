import type { Dispatch, RefObject, SetStateAction } from 'react';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { GAME_EVENT, GAME_STATUS } from '../engine/game.consts';
import type { GameEvent, GameState } from '../engine/game.types';
import { ARENA_ATTR, BUG_ATTR } from './dom.consts';
import { flash, setPips } from './dom.utils';
import { applyEvents } from './ui.utils';
import type { GameUi } from './useStackInvaders.types';

interface GameEventsDeps {
  bugEls: RefObject<Map<string, HTMLElement>>;
  arenaRef: RefObject<HTMLElement | null>;
  setUi: Dispatch<SetStateAction<GameUi>>;
  addBurst: (name: string, el: HTMLElement) => void;
  later: (fn: () => void, ms: number) => void;
}

/** Turns engine events into DOM effects, delayed UI changes and the React ui state. */
export function useGameEvents({ bugEls, arenaRef, setUi, addBurst, later }: GameEventsDeps) {
  function onHit(event: Extract<GameEvent, { type: typeof GAME_EVENT.hit }>, el?: HTMLElement) {
    if (el && event.hp > 0) {
      setPips(el, event.hp);
      flash(el, BUG_ATTR.hit, STACK_INVADERS.hitFlashMs);
    }
  }

  function onKill(event: Extract<GameEvent, { type: typeof GAME_EVENT.kill }>, el?: HTMLElement) {
    if (!el) {
      return;
    }
    addBurst(event.name, el);
    later(() => {
      setUi((current) => ({ ...current, unlocked: [...current.unlocked, event.name] }));
    }, STACK_INVADERS.flyMs);
  }

  function onShipHit(
    event: Extract<GameEvent, { type: typeof GAME_EVENT.shipHit }>,
    state: GameState,
    el?: HTMLElement,
  ) {
    if (el && arenaRef.current) {
      setPips(el, state.bugs.find((bug) => bug.id === event.bugId)?.maxHp ?? 0);
      flash(arenaRef.current, ARENA_ATTR.shake, STACK_INVADERS.shakeMs);
    }
  }

  function onWon() {
    later(() => {
      setUi((current) => ({ ...current, status: GAME_STATUS.won }));
    }, STACK_INVADERS.wonDelayMs);
  }

  function handleEvent(event: GameEvent, state: GameState): void {
    const el = 'bugId' in event ? bugEls.current.get(event.bugId) : undefined;
    switch (event.type) {
      case GAME_EVENT.hit:
        onHit(event, el);
        break;
      case GAME_EVENT.kill:
        onKill(event, el);
        break;
      case GAME_EVENT.shipHit:
        onShipHit(event, state, el);
        break;
      case GAME_EVENT.won:
        onWon();
        break;
      case GAME_EVENT.failed:
        break;
    }
  }

  function handleEvents(state: GameState, events: readonly GameEvent[]): void {
    for (const event of events) {
      handleEvent(event, state);
    }
    setUi((current) => applyEvents(current, state, events));
  }

  return { handleEvents };
}
