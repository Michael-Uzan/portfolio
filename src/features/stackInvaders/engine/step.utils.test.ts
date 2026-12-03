import { describe, expect, it } from 'vitest';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { GAME_EVENT } from './game.consts';
import type { Bug } from './game.types';
import { damageBug, findHitBugIndex, moveLaser } from './step.utils';

const ARENA = { width: 500, height: 500 };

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

describe('damageBug', () => {
  it('a hit leaves the bug alive with one hp less', () => {
    const result = damageBug(bug({ hp: 2 }));
    expect(result.bug).toMatchObject({ hp: 1, alive: true });
    expect(result.events).toEqual([{ type: GAME_EVENT.hit, bugId: 'React', hp: 1 }]);
    expect(result.points).toBe(0);
  });

  it('the last hp kills it, scores maxHp x points and emits kill', () => {
    const result = damageBug(bug({ hp: 1, maxHp: 3 }));
    expect(result.bug).toMatchObject({ hp: 0, alive: false });
    expect(result.points).toBe(3 * STACK_INVADERS.pointsPerHp);
    expect(result.events).toEqual([
      { type: GAME_EVENT.hit, bugId: 'React', hp: 0 },
      { type: GAME_EVENT.kill, bugId: 'React', name: 'React', points: result.points },
    ]);
  });
});

describe('moveLaser', () => {
  it('advances by velocity x dt', () => {
    const next = moveLaser({ id: 0, x: 50, y: 80, vx: 10, vy: -40, angleDeg: 0 }, 0.5);
    expect(next).toMatchObject({ x: 55, y: 60 });
  });
});

describe('findHitBugIndex', () => {
  const from = { x: 50, y: 60 };
  const to = { x: 50, y: 40 };

  it('finds the live bug the laser path crosses', () => {
    const bugs = [bug({ id: 'A', x: 10 }), bug({ id: 'B', x: 50, y: 50 })];
    expect(findHitBugIndex(bugs, from, to, ARENA, 16)).toBe(1);
  });

  it('skips dead bugs and returns -1 when nothing is hit', () => {
    expect(findHitBugIndex([bug({ y: 50, alive: false })], from, to, ARENA, 16)).toBe(-1);
    expect(findHitBugIndex([bug({ x: 5 })], from, to, ARENA, 16)).toBe(-1);
  });
});
