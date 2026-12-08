import { useEffect, useRef, useState, type MouseEvent, type RefObject } from 'react';
import { COARSE_POINTER_QUERY } from '@/config/breakpoints.config';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { stack } from '@/content/stack';
import { useInView } from '@/hooks/useInView';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { Burst } from '../arena/arena.types';
import { GAME_STATUS } from '../engine/game.consts';
import type { GameState } from '../engine/game.types';
import { createGame, fireLaser, pauseGame, startGame, stepGame } from '../engine/game.utils';
import { toArenaPoint } from '../engine/units.utils';
import { categoryColor } from '../stack.utils';
import { writeFrame } from './dom.utils';
import { initialUi } from './ui.utils';
import { useGameEvents } from './useGameEvents';
import { useGameLoop } from './useGameLoop';
import { usePauseWhenHidden } from './usePauseWhenHidden';
import type { GameUi } from './useStackInvaders.types';
import { useTimeouts } from './useTimeouts';

export function useStackInvaders(sectionRef: RefObject<HTMLElement | null>) {
  const inView = useInView(sectionRef);
  const coarse = useMediaQuery(COARSE_POINTER_QUERY);
  const [game, setGame] = useState<GameState>(() => createGame(stack, Math.random));
  const stateRef = useRef(game);
  const [ui, setUi] = useState<GameUi>(() => initialUi());
  const [bursts, setBursts] = useState<Burst[]>([]);
  const arenaRef = useRef<HTMLButtonElement>(null);
  const listEndRef = useRef<HTMLSpanElement>(null);
  const bugEls = useRef(new Map<string, HTMLElement>());
  const laserEls = useRef<(HTMLElement | null)[]>([]);
  const { later, clearAll } = useTimeouts();

  // Plain functions: useGameLoop always calls the latest onFrame, so nothing here goes stale.
  function addBurst(name: string, el: HTMLElement): void {
    const bug = stateRef.current.bugs.find((item) => item.id === name);
    if (!bug) {
      return;
    }
    const label = el.querySelector('span')?.getBoundingClientRect();
    setBursts((current) => [
      ...current,
      {
        id: `${name}:${Date.now()}`,
        name,
        color: categoryColor(name),
        x: bug.x,
        y: bug.y,
        from: label ? { left: label.left, top: label.top } : null,
      },
    ]);
  }

  const { handleEvents } = useGameEvents({ bugEls, arenaRef, setUi, addBurst, later });

  useGameLoop(ui.status === GAME_STATUS.playing, (dtMs) => {
    const arena = arenaRef.current?.getBoundingClientRect();
    if (!arena) {
      return;
    }
    const radius = coarse ? STACK_INVADERS.hitRadiusPx.touch : STACK_INVADERS.hitRadiusPx.mouse;
    const { state, events } = stepGame(stateRef.current, dtMs, arena, radius);
    stateRef.current = state;
    writeFrame(state, bugEls.current, laserEls.current);
    if (events.length > 0) {
      handleEvents(state, events);
    }
  });

  usePauseWhenHidden(inView, () => {
    if (stateRef.current.status === GAME_STATUS.playing) {
      stateRef.current = pauseGame(stateRef.current);
      setUi((current) => ({ ...current, status: GAME_STATUS.paused }));
    }
  });

  // Starting/resuming unmounts the overlay button that held focus; hand it to the arena.
  useEffect(() => {
    const active = document.activeElement;
    if (ui.status === GAME_STATUS.playing && (!active || active === document.body)) {
      arenaRef.current?.focus({ preventScroll: true });
    }
  }, [ui.status]);

  const restart = () => {
    clearAll();
    const fresh = startGame(createGame(stack, Math.random));
    stateRef.current = fresh;
    bugEls.current.clear();
    setGame(fresh);
    setBursts([]);
    setUi((current) => ({
      ...initialUi(current.round + 1),
      status: GAME_STATUS.playing,
      hasFired: current.hasFired,
    }));
  };

  const shoot = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = arenaRef.current?.getBoundingClientRect();
    if (!rect) {
      return;
    }
    // Keyboard "click" (Enter/Space) has detail 0 and no pointer position: fire straight up.
    const target =
      event.detail === 0
        ? { x: STACK_INVADERS.ship.xPct, y: 0 }
        : toArenaPoint(event.clientX, event.clientY, rect);
    stateRef.current = fireLaser(stateRef.current, target, rect, performance.now());
  };

  // The tap that starts the game also shoots; a tap that only resumes a pause does not.
  const start = (event: MouseEvent<HTMLButtonElement>) => {
    const firstStart = stateRef.current.status === GAME_STATUS.ready;
    stateRef.current = startGame(stateRef.current);
    setUi((current) => ({ ...current, status: GAME_STATUS.playing }));
    if (firstStart) {
      shoot(event);
    }
  };

  // A shot in the running game shows the visitor got it, so the hint can go.
  const fire = (event: MouseEvent<HTMLButtonElement>) => {
    shoot(event);
    if (!ui.hasFired) {
      setUi((current) => ({ ...current, hasFired: true }));
    }
  };

  return {
    ui,
    bugs: game.bugs,
    bursts,
    arenaRef,
    listEndRef,
    bugRef: (id: string) => (el: HTMLDivElement | null) => {
      if (el) {
        bugEls.current.set(id, el);
      }
    },
    laserRef: (index: number) => (el: HTMLDivElement | null) => {
      laserEls.current[index] = el;
    },
    start,
    restart,
    fire,
    removeBurst: (id: string) => {
      setBursts((current) => current.filter((burst) => burst.id !== id));
    },
  };
}
