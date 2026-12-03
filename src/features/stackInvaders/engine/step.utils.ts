import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { GAME_EVENT } from './game.consts';
import type { ArenaSize, Bug, GameEvent, Laser, Point } from './game.types';
import { isOffArena, segmentDistancePx } from './geometry.utils';

export function moveLaser(laser: Laser, dt: number): Laser {
  return { ...laser, x: laser.x + laser.vx * dt, y: laser.y + laser.vy * dt };
}

/** The first live bug the laser's path (from → to) passes within `radiusPx` of, or -1. */
export function findHitBugIndex(
  bugs: readonly Bug[],
  from: Point,
  to: Point,
  arena: ArenaSize,
  radiusPx: number,
): number {
  return bugs.findIndex((bug) => bug.alive && segmentDistancePx(bug, from, to, arena) < radiusPx);
}

/** One hit: -1 hp; the last hp kills the bug and scores its max hp. */
export function damageBug(bug: Bug): { bug: Bug; events: GameEvent[]; points: number } {
  const hp = bug.hp - 1;
  const events: GameEvent[] = [{ type: GAME_EVENT.hit, bugId: bug.id, hp }];
  let points = 0;
  if (hp <= 0) {
    points = bug.maxHp * STACK_INVADERS.pointsPerHp;
    events.push({ type: GAME_EVENT.kill, bugId: bug.id, name: bug.name, points });
  }

  return { bug: { ...bug, hp, alive: hp > 0 }, events, points };
}

export function resolveLasers(
  lasers: readonly Laser[],
  bugs: Bug[],
  dt: number,
  arena: ArenaSize,
  hitRadiusPx: number,
  events: GameEvent[],
): { lasers: Laser[]; bugs: Bug[]; points: number } {
  const flying: Laser[] = [];
  let points = 0;
  for (const laser of lasers) {
    const next = moveLaser(laser, dt);
    const index = findHitBugIndex(bugs, laser, next, arena, hitRadiusPx);
    const target = bugs[index];
    if (!target) {
      if (!isOffArena(next)) {
        flying.push(next);
      }
      continue;
    }
    const damaged = damageBug(target);
    bugs[index] = damaged.bug;
    events.push(...damaged.events);
    points += damaged.points;
  }

  return { lasers: flying, bugs, points };
}

export function resolveShipHits(
  bugs: Bug[],
  hull: number,
  events: GameEvent[],
): { bugs: Bug[]; hull: number } {
  const { shipLineYPct, respawnYPct, hullDamage } = STACK_INVADERS;
  let left = hull;
  const next = bugs.map((bug) => {
    if (!bug.alive || bug.y < shipLineYPct) {
      return bug;
    }
    left = Math.max(0, left - hullDamage);
    events.push({ type: GAME_EVENT.shipHit, bugId: bug.id });

    return { ...bug, y: respawnYPct, hp: bug.maxHp };
  });

  return { bugs: next, hull: left };
}
