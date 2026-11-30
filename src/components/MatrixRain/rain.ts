import { MATRIX_RAIN } from '@/config/matrixRain.config';
import type { Random } from '@/types/random.types';
import { between, intBetween, randomGlyph } from '@/utils/random.utils';
import type {
  CreateRainOptions,
  LayoutColumn,
  RainBounds,
  RainColumn,
  RainDepth,
  RainState,
  StepRainOptions,
} from './MatrixRain.types';

const { depths, cluster, glyphs, longAlpha, longRatio, longSpeed, longTrail, trailLength } =
  MATRIX_RAIN;
const DEPTH_ORDER: Record<RainDepth, number> = { far: 0, mid: 1, near: 2 };
/** Split once: every step may pick a glyph and Katakana are multi-byte. */
const GLYPHS = Array.from(glyphs);

/** One group of columns, e.g. 2 far + 3 mid + 1 near, shuffled so every cluster looks different. */
export function buildCluster(random: Random = Math.random): RainDepth[] {
  const group: RainDepth[] = [
    ...Array<RainDepth>(intBetween(cluster.far, random)).fill('far'),
    ...Array<RainDepth>(intBetween(cluster.mid, random)).fill('mid'),
    ...Array<RainDepth>(intBetween(cluster.near, random)).fill('near'),
  ];
  for (let i = group.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [group[i], group[j]] = [group[j] ?? 'mid', group[i] ?? 'mid'];
  }

  return group;
}

/** Fills the width left to right with clusters, each followed by an empty gap. */
export function layoutColumns(width: number, random: Random = Math.random): LayoutColumn[] {
  const columns: LayoutColumn[] = [];
  let x = 0;
  while (x < width) {
    for (const depth of buildCluster(random)) {
      if (x >= width) {
        break;
      }
      columns.push({ x, depth });
      x += depths[depth].fontSize;
    }
    x += intBetween(cluster.gap, random) * depths.mid.fontSize;
  }

  return columns;
}

/**
 * Picks `ratio` of the columns, one at random from each equal slice of the left-to-right order,
 * so the picks spread across the whole width instead of clumping.
 */
export function pickEvenly(
  count: number,
  ratio: number,
  random: Random = Math.random,
): Set<number> {
  const picks = Math.round(count * ratio);
  const chosen = new Set<number>();
  for (let k = 0; k < picks; k++) {
    const from = Math.floor((k * count) / picks);
    const to = Math.floor(((k + 1) * count) / picks);
    chosen.add(from + Math.floor(random() * (to - from)));
  }

  return chosen;
}

function randomTrail(length: number, random: Random): string[] {
  return Array.from({ length }, () => randomGlyph(GLYPHS, random));
}

/** 0..count-1 in random order (Fisher-Yates). */
function shuffledSlots(count: number, random: Random): number[] {
  const slots = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [slots[i], slots[j]] = [slots[j] ?? 0, slots[i] ?? 0];
  }

  return slots;
}

/** Lays out clustered columns, each with its depth's size, a start row, speed, opacity and a full trail. */
export function createRain({
  width,
  home,
  page,
  random = Math.random,
}: CreateRainOptions): RainState {
  const layout = layoutColumns(width, random);
  const longIndexes = pickEvenly(layout.length, longRatio, random);
  // Long columns start in equal slices of the page height, in shuffled order so height doesn't track x.
  const slots = shuffledSlots(longIndexes.size, random);
  let longCount = 0;
  const columns: RainColumn[] = layout.map(({ x, depth }, index) => {
    const preset = depths[depth];
    const long = longIndexes.has(index);
    const bound = long ? page : home;
    const startPx = long
      ? (((slots[longCount++] ?? 0) + random()) / slots.length) * page
      : random() * bound;

    return {
      x,
      depth,
      fontSize: preset.fontSize,
      y: startPx / preset.fontSize,
      bound,
      long,
      glyphs: randomTrail(long ? Math.round(longTrail / preset.fontSize) : trailLength, random),
      speed: between(preset.speed, random) * (long ? longSpeed : 1),
      alpha: between(preset.alpha, random) * (long ? longAlpha : 1),
    };
  });
  columns.sort((a, b) => DEPTH_ORDER[a.depth] - DEPTH_ORDER[b.depth]);

  return { columns };
}

/** Re-targets every column's restart line after the page height changed, keeping positions. */
export function rebound({ columns }: RainState, { home, page }: RainBounds): RainState {
  return { columns: columns.map((column) => ({ ...column, bound: column.long ? page : home })) };
}

/** Advances every column one frame; columns past their bound restart at random so they stay staggered. */
export function stepRain(
  { columns }: RainState,
  { resetChance, random = Math.random }: StepRainOptions,
): RainState {
  return {
    columns: columns.map((column) => {
      if (column.y * column.fontSize > column.bound && random() < resetChance) {
        return { ...column, y: 0 };
      }
      const y = column.y + column.speed;
      const rows = Math.floor(y) - Math.floor(column.y);
      if (rows <= 0) {
        return { ...column, y };
      }
      const fresh = Array.from({ length: rows }, () => randomGlyph(GLYPHS, random));

      return { ...column, y, glyphs: [...fresh, ...column.glyphs].slice(0, column.glyphs.length) };
    }),
  };
}
