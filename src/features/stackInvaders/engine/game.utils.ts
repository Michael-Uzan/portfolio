import { STACK_INVADERS } from '@/config/stackInvaders.config';
import type { Random } from '@/types/random.types';
import type { StackItem } from '@/types/stack.types';
import { clampAim } from './aim.utils';
import { GAME_EVENT, GAME_STATUS } from './game.consts';
import type {
  ArenaSize,
  Bug,
  GameEvent,
  GameState,
  GameStatus,
  Laser,
  Point,
  StepResult,
} from './game.types';
import { laserVelocityPct, radToDeg } from './laser.utils';
import { createBugs } from './spawn.utils';
import { resolveLasers, resolveShipHits } from './step.utils';
import { pctToPx } from './units.utils';

export function createGame(items: readonly StackItem[], random: Random): GameState {
  return {
    status: GAME_STATUS.ready,
    bugs: createBugs(items, random),
    lasers: [],
    score: 0,
    hull: STACK_INVADERS.hullMax,
    nextLaserId: 0,
    lastShotMs: -Infinity,
  };
}

export function startGame(state: GameState): GameState {
  return { ...state, status: GAME_STATUS.playing };
}

export function pauseGame(state: GameState): GameState {
  return state.status === GAME_STATUS.playing ? { ...state, status: GAME_STATUS.paused } : state;
}

export function canFire(lastShotMs: number, nowMs: number): boolean {
  return nowMs - lastShotMs >= 1000 / STACK_INVADERS.fireRatePerS;
}

/** Target is in arena %. Speed is the same in px whatever the aim, so velocity is scaled per axis. */
export function fireLaser(
  state: GameState,
  target: Point,
  arena: ArenaSize,
  nowMs: number,
): GameState {
  const { ship, maxAimDeg, laserSpeed, maxLasers } = STACK_INVADERS;
  if (
    state.status !== GAME_STATUS.playing ||
    !canFire(state.lastShotMs, nowMs) ||
    state.lasers.length >= maxLasers
  ) {
    return state;
  }
  const dxPx = pctToPx(target.x - ship.xPct, arena.width);
  const dyPx = pctToPx(target.y - ship.noseYPct, arena.height);
  const angle = clampAim(dxPx, dyPx, maxAimDeg);
  const speedPx = laserSpeed * arena.height;
  const laser: Laser = {
    id: state.nextLaserId,
    x: ship.xPct,
    y: ship.noseYPct,
    ...laserVelocityPct(angle, speedPx, arena),
    angleDeg: radToDeg(angle),
  };

  return {
    ...state,
    lasers: [...state.lasers, laser],
    nextLaserId: state.nextLaserId + 1,
    lastShotMs: nowMs,
  };
}

export function stepGame(
  state: GameState,
  dtMs: number,
  arena: ArenaSize,
  hitRadiusPx: number,
): StepResult {
  if (state.status !== GAME_STATUS.playing) {
    return { state, events: [] };
  }
  const dt = Math.min(dtMs, STACK_INVADERS.maxDtMs) / 1000;
  const events: GameEvent[] = [];
  const moved = state.bugs.map((bug) => (bug.alive ? { ...bug, y: bug.y + bug.speed * dt } : bug));
  const shot = resolveLasers(state.lasers, moved, dt, arena, hitRadiusPx, events);
  const landed = resolveShipHits(shot.bugs, state.hull, events);
  const status = nextStatus(landed.hull, landed.bugs);
  if (status === GAME_STATUS.failed) {
    events.push({ type: GAME_EVENT.failed });
  }
  if (status === GAME_STATUS.won) {
    events.push({ type: GAME_EVENT.won });
  }

  return {
    state: {
      ...state,
      bugs: landed.bugs,
      lasers: shot.lasers,
      hull: landed.hull,
      score: state.score + shot.points,
      status,
    },
    events,
  };
}

/** Failed is checked first, so a fatal hit beats a last kill in the same frame. */
function nextStatus(hull: number, bugs: readonly Bug[]): GameStatus {
  if (hull <= 0) {
    return GAME_STATUS.failed;
  }
  if (bugs.every((bug) => !bug.alive)) {
    return GAME_STATUS.won;
  }

  return GAME_STATUS.playing;
}
