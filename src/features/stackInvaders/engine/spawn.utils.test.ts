import { describe, expect, it } from 'vitest';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { stack } from '@/content/stack';
import { createSeededRandom } from '@/utils/random.utils';
import { createBugs } from './spawn.utils';

const SEEDS = [1, 7, 42, 1234, 99999];
/** Half a bug on the shortest arena: a centre higher than this is cut by the top edge. */
const HALF_BUG_PCT = 5;
/** The opening bugs stay in the top part, well clear of the start text. */
const TOP_AREA_PCT = 20;

describe('createBugs', () => {
  it('makes one live bug per tech', () => {
    const bugs = createBugs(stack, createSeededRandom(1));
    expect(bugs.map((bug) => bug.name).sort()).toEqual(stack.map((item) => item.name).sort());
    expect(bugs.every((bug) => bug.alive)).toBe(true);
  });

  it.each(SEEDS)('opens with three bugs near the top, spread out (seed %i)', (seed) => {
    const shown = createBugs(stack, createSeededRandom(seed)).filter((bug) => bug.y >= 0);
    expect(shown).toHaveLength(STACK_INVADERS.openingBugs);
    expect(shown.every((bug) => bug.y >= HALF_BUG_PCT && bug.y <= TOP_AREA_PCT)).toBe(true);
    const xs = shown.map((bug) => bug.x).sort((a, b) => a - b);
    expect(xs[0]).toBeLessThan(25);
    expect(xs[2]).toBeGreaterThan(75);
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
