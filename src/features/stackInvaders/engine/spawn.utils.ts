import { STACK_INVADERS } from '@/config/stackInvaders.config';
import type { Random } from '@/types/random.types';
import type { StackItem } from '@/types/stack.types';
import { between, intBetween } from '@/utils/random.utils';
import { ARENA_FULL_PCT } from './game.consts';
import type { Bug, SpawnSlot } from './game.types';

/** A few shuffled bugs open on screen; every `lanes` after them form the next, faster wave above. */
export function createBugs(items: readonly StackItem[], random: Random): Bug[] {
  return shuffle(items, random).map((item, index) => createBug(item, index, random));
}

function spawnSlot(index: number): SpawnSlot {
  const { lanes, openingBugs, openingRowYPct, firstRowYPct, rowGapPct } = STACK_INVADERS;
  if (index < openingBugs) {
    return { column: (index + 0.5) / openingBugs, wave: 0, rowYPct: openingRowYPct };
  }
  const queued = index - openingBugs;
  const row = Math.floor(queued / lanes);

  return {
    column: ((queued % lanes) + 0.5) / lanes,
    wave: row + 1,
    rowYPct: firstRowYPct - row * rowGapPct,
  };
}

function createBug(item: StackItem, index: number, random: Random): Bug {
  const { laneJitterPct, rowJitterPct, speedPct, waveSpeedStepPct, hp } = STACK_INVADERS;
  const { column, wave, rowYPct } = spawnSlot(index);
  const maxHp = intBetween(hp, random);

  return {
    id: item.name,
    name: item.name,
    x: column * ARENA_FULL_PCT + between([-laneJitterPct, laneJitterPct], random),
    y: rowYPct - random() * rowJitterPct,
    speed: between(speedPct, random) + wave * waveSpeedStepPct,
    hp: maxHp,
    maxHp,
    alive: true,
  };
}

function shuffle<T>(items: readonly T[], random: Random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const a = out[i];
    const b = out[j];
    if (a !== undefined && b !== undefined) {
      out[i] = b;
      out[j] = a;
    }
  }

  return out;
}
