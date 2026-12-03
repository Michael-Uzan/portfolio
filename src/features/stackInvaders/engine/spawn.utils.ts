import { STACK_INVADERS } from '@/config/stackInvaders.config';
import type { Random } from '@/types/random.types';
import type { StackItem } from '@/types/stack.types';
import { between, intBetween } from '@/utils/random.utils';
import { ARENA_FULL_PCT } from './game.consts';
import type { Bug } from './game.types';

/** Shuffled into lanes; every `lanes` bugs form the next, faster wave above the arena. */
export function createBugs(items: readonly StackItem[], random: Random): Bug[] {
  return shuffle(items, random).map((item, index) => createBug(item, index, random));
}

function createBug(item: StackItem, index: number, random: Random): Bug {
  const {
    lanes,
    laneJitterPct,
    rowGapPct,
    firstRowYPct,
    rowJitterPct,
    speedPct,
    waveSpeedStepPct,
    hp,
  } = STACK_INVADERS;
  const lane = index % lanes;
  const wave = Math.floor(index / lanes);
  const maxHp = intBetween(hp, random);

  return {
    id: item.name,
    name: item.name,
    x: ((lane + 0.5) / lanes) * ARENA_FULL_PCT + between([-laneJitterPct, laneJitterPct], random),
    y: firstRowYPct - wave * rowGapPct - random() * rowJitterPct,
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
