import { describe, expect, it } from 'vitest';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { stack } from '@/content/stack';
import { createSeededRandom } from '@/utils/random.utils';
import type { Bug, GameState } from './game.types';
import { canFire, createGame, fireLaser, pauseGame, startGame, stepGame } from './game.utils';

const ARENA = { width: 500, height: 500 };
const HIT_RADIUS_PX = STACK_INVADERS.hitRadiusPx.mouse;

function bug(over: Partial<Bug> = {}): Bug {
  return {
    id: 'React',
    name: 'React',
    x: 50,
    y: 20,
    speed: 2,
    hp: 2,
    maxHp: 2,
    alive: true,
    ...over,
  };
}

function playing(over: Partial<GameState> = {}): GameState {
  return {
    status: 'playing',
    bugs: [bug()],
    lasers: [],
    score: 0,
    hull: 100,
    nextLaserId: 0,
    lastShotMs: -Infinity,
    ...over,
  };
}

describe('createGame / start / pause', () => {
  it('starts ready with full hull and one bug per tech', () => {
    const game = createGame(stack, createSeededRandom(1));
    expect(game.status).toBe('ready');
    expect(game.hull).toBe(STACK_INVADERS.hullMax);
    expect(game.bugs).toHaveLength(stack.length);
  });

  it('start and pause move between states', () => {
    const game = startGame(createGame(stack, createSeededRandom(1)));
    expect(game.status).toBe('playing');
    expect(pauseGame(game).status).toBe('paused');
    expect(startGame(pauseGame(game)).status).toBe('playing');
  });

  it('pause leaves a finished game alone', () => {
    expect(pauseGame(playing({ status: 'failed' })).status).toBe('failed');
  });
});

describe('stepGame', () => {
  it('does nothing unless playing', () => {
    const state = playing({ status: 'paused' });
    expect(stepGame(state, 16, ARENA, HIT_RADIUS_PX).state).toBe(state);
  });

  it('moves bugs by speed × dt', () => {
    const { state } = stepGame(playing(), 1000 / 50, ARENA, HIT_RADIUS_PX);
    expect(state.bugs[0]?.y).toBeCloseTo(20 + 2 * 0.02);
  });

  it('caps dt so a long frame cannot jump a bug into the ship', () => {
    const { state } = stepGame(playing(), 5000, ARENA, HIT_RADIUS_PX);
    expect(state.bugs[0]?.y).toBeCloseTo(20 + 2 * (STACK_INVADERS.maxDtMs / 1000));
  });

  it('a laser hit takes one hp and emits hit', () => {
    const laser = { id: 0, x: 50, y: 21, vx: 0, vy: 0, angleDeg: 0 };
    const { state, events } = stepGame(playing({ lasers: [laser] }), 16, ARENA, HIT_RADIUS_PX);
    expect(state.bugs[0]?.hp).toBe(1);
    expect(state.lasers).toHaveLength(0);
    expect(events).toContainEqual({ type: 'hit', bugId: 'React', hp: 1 });
  });

  it('the last hp kills: event, score, bug dead', () => {
    const laser = { id: 0, x: 50, y: 21, vx: 0, vy: 0, angleDeg: 0 };
    const start = playing({
      bugs: [bug({ hp: 1, maxHp: 3 }), bug({ id: 'Git', name: 'Git', x: 10 })],
      lasers: [laser],
    });
    const { state, events } = stepGame(start, 16, ARENA, HIT_RADIUS_PX);
    expect(state.bugs[0]?.alive).toBe(false);
    expect(state.score).toBe(300);
    expect(events).toContainEqual({ type: 'kill', bugId: 'React', name: 'React', points: 300 });
  });

  it('a fast laser cannot tunnel through a bug between frames', () => {
    const fast = { id: 0, x: 50, y: 30, vx: 0, vy: -1400, angleDeg: 0 };
    const { state, events } = stepGame(playing({ lasers: [fast] }), 50, ARENA, HIT_RADIUS_PX);
    expect(state.bugs[0]?.hp).toBe(1);
    expect(state.lasers).toHaveLength(0);
    expect(events).toContainEqual({ type: 'hit', bugId: 'React', hp: 1 });
  });

  it('a laser that misses keeps flying; one that leaves the arena is dropped', () => {
    const miss = { id: 0, x: 90, y: 50, vx: 0, vy: -10, angleDeg: 0 };
    const gone = { id: 1, x: 50, y: -10, vx: 0, vy: -10, angleDeg: 0 };
    const { state } = stepGame(playing({ lasers: [miss, gone] }), 16, ARENA, HIT_RADIUS_PX);
    expect(state.lasers.map((laser) => laser.id)).toEqual([0]);
  });

  it('a bug reaching the ship costs hull and respawns at the top with full hp', () => {
    const start = playing({ bugs: [bug({ y: STACK_INVADERS.shipLineYPct, hp: 1, maxHp: 3 })] });
    const { state, events } = stepGame(start, 16, ARENA, HIT_RADIUS_PX);
    expect(state.hull).toBe(STACK_INVADERS.hullMax - STACK_INVADERS.hullDamage);
    expect(state.bugs[0]).toMatchObject({ y: STACK_INVADERS.respawnYPct, hp: 3, alive: true });
    expect(events).toContainEqual({ type: 'shipHit', bugId: 'React' });
  });

  it('hull at 0 fails the game', () => {
    const start = playing({ hull: 10, bugs: [bug({ y: 99 })] });
    const { state, events } = stepGame(start, 16, ARENA, HIT_RADIUS_PX);
    expect(state.hull).toBe(0);
    expect(state.status).toBe('failed');
    expect(events).toContainEqual({ type: 'failed' });
  });

  it('the last kill wins', () => {
    const laser = { id: 0, x: 50, y: 21, vx: 0, vy: 0, angleDeg: 0 };
    const { state, events } = stepGame(
      playing({ bugs: [bug({ hp: 1 })], lasers: [laser] }),
      16,
      ARENA,
      HIT_RADIUS_PX,
    );
    expect(state.status).toBe('won');
    expect(events).toContainEqual({ type: 'won' });
  });

  it('a fatal hit in the same frame as a kill still fails', () => {
    const laser = { id: 0, x: 50, y: 21, vx: 0, vy: 0, angleDeg: 0 };
    const start = playing({
      hull: 10,
      lasers: [laser],
      bugs: [bug({ hp: 1 }), bug({ id: 'Git', name: 'Git', x: 10, y: 99 })],
    });
    const { state, events } = stepGame(start, 16, ARENA, HIT_RADIUS_PX);
    expect(state.status).toBe('failed');
    expect(events).not.toContainEqual({ type: 'won' });
  });
});

describe('fireLaser', () => {
  it('fires from the ship nose toward the target', () => {
    const state = fireLaser(playing(), { x: 50, y: 0 }, ARENA, 1000);
    expect(state.lasers).toHaveLength(1);
    expect(state.lasers[0]).toMatchObject({
      x: STACK_INVADERS.ship.xPct,
      y: STACK_INVADERS.ship.noseYPct,
      angleDeg: 0,
    });
    expect(state.lasers[0]?.vy).toBeLessThan(0);
    expect(state.lastShotMs).toBe(1000);
  });

  it('a click below the ship still fires upward', () => {
    const state = fireLaser(playing(), { x: 70, y: 99 }, ARENA, 1000);
    expect(state.lasers[0]?.vy).toBeLessThan(0);
    expect(state.lasers[0]?.angleDeg).toBeCloseTo(STACK_INVADERS.maxAimDeg);
  });

  it('respects the fire cap', () => {
    const once = fireLaser(playing(), { x: 50, y: 0 }, ARENA, 1000);
    expect(fireLaser(once, { x: 50, y: 0 }, ARENA, 1010).lasers).toHaveLength(1);
    expect(canFire(1000, 1000 + 1000 / STACK_INVADERS.fireRatePerS)).toBe(true);
  });

  it('does not fire unless playing', () => {
    expect(
      fireLaser(playing({ status: 'paused' }), { x: 50, y: 0 }, ARENA, 1000).lasers,
    ).toHaveLength(0);
  });
});
