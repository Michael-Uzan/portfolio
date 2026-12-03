import { describe, expect, it } from 'vitest';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { stack } from '@/content/stack';
import { createSeededRandom } from '@/utils/random.utils';
import { createBugs } from './spawn.utils';

const SEEDS = [1, 7, 42, 1234, 99999];

describe('createBugs', () => {
  it('makes one live bug per tech, all above the arena', () => {
    const bugs = createBugs(stack, createSeededRandom(1));
    expect(bugs.map((bug) => bug.name).sort()).toEqual(stack.map((item) => item.name).sort());
    expect(bugs.every((bug) => bug.alive && bug.y < 0)).toBe(true);
  });

  it.each(SEEDS)('gives every bug 1–4 HP, full (seed %i)', (seed) => {
    for (const bug of createBugs(stack, createSeededRandom(seed))) {
      expect(bug.maxHp).toBeGreaterThanOrEqual(1);
      expect(bug.maxHp).toBeLessThanOrEqual(4);
      expect(bug.hp).toBe(bug.maxHp);
    }
  });

  it.each(SEEDS)('never puts two bugs close together (seed %i)', (seed) => {
    const bugs = createBugs(stack, createSeededRandom(seed));
    for (const [i, a] of bugs.entries()) {
      for (const b of bugs.slice(i + 1)) {
        const apart = Math.abs(a.x - b.x) >= 10 || Math.abs(a.y - b.y) >= 15;
        expect(apart, `${a.name} vs ${b.name}`).toBe(true);
      }
    }
  });

  it('makes later waves faster', () => {
    const bugs = createBugs(stack, createSeededRandom(3));
    const { lanes, speedPct, waveSpeedStepPct } = STACK_INVADERS;
    const lastWave = bugs.slice(lanes * 3);
    expect(lastWave.every((bug) => bug.speed >= speedPct[0] + 3 * waveSpeedStepPct)).toBe(true);
  });

  it('is deterministic for a seed', () => {
    expect(createBugs(stack, createSeededRandom(5))).toEqual(
      createBugs(stack, createSeededRandom(5)),
    );
  });
});
