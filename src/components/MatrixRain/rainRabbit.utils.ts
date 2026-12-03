import { RAIN_GLYPHS } from '@/config/matrixRain.config';
import { RAIN_RABBIT_TUNING } from '@/config/rabbit.config';
import { GUTTER_SIDE, RABBIT_ICON_SIZE, RAIN_RABBIT } from '@/consts/rabbit.consts';
import type { Random } from '@/types/random.types';
import type { GutterSide, RainRabbitMode, RainRabbitShape } from '@/types/rabbit.types';
import { between, randomGlyphs } from '@/utils/random.utils';
import type { RabbitCell, RainRabbitEvent, SpawnOptions, TaggedSection } from './rainRabbit.types';

/** Cells of a grid laid over the 24px icon whose centre lies on the stroke. */
export function rabbitMask(
  inStroke: (x: number, y: number) => boolean,
  grid: number,
): RabbitCell[] {
  const cells: RabbitCell[] = [];
  const cellSize = RABBIT_ICON_SIZE / grid;
  for (let row = 0; row < grid; row++) {
    for (let col = 0; col < grid; col++) {
      if (inStroke((col + 0.5) * cellSize, (row + 0.5) * cellSize)) {
        cells.push({ col, row });
      }
    }
  }

  return cells;
}

export function shapeBoxWidth(shape: RainRabbitShape): number {
  if (shape === RAIN_RABBIT.outline) {
    return RAIN_RABBIT_TUNING.outline.grid * RAIN_RABBIT_TUNING.outline.fontPx;
  }

  return RAIN_RABBIT_TUNING.glyph.fontPx * RAIN_RABBIT_TUNING.glyph.iconScale;
}

/** Left edge (screen px) of a box inside one side gutter, or null when the gutter is too narrow. */
export function gutterX(
  viewportWidth: number,
  boxWidth: number,
  side: GutterSide,
  random: Random,
): number | null {
  const room =
    viewportWidth * RAIN_RABBIT_TUNING.gutterRatio - boxWidth - RAIN_RABBIT_TUNING.marginPx;
  if (room < 0) {
    return null;
  }
  const offset = RAIN_RABBIT_TUNING.marginPx + random() * room;
  const x = side === GUTTER_SIDE.left ? offset : viewportWidth - offset - boxWidth;

  return x;
}

export function visibleTargets(
  sections: readonly TaggedSection[],
  scrollY: number,
  viewportHeight: number,
): TaggedSection[] {
  const viewBottom = scrollY + viewportHeight;

  return sections.filter(
    (section) =>
      Math.min(section.bottom, viewBottom) - Math.max(section.top, scrollY) >=
      RAIN_RABBIT_TUNING.minVisiblePx,
  );
}

export function resolveShape(mode: RainRabbitMode, random: Random): RainRabbitShape {
  if (mode !== RAIN_RABBIT.both) {
    return mode;
  }
  const shape =
    random() < RAIN_RABBIT_TUNING.outlineChance ? RAIN_RABBIT.outline : RAIN_RABBIT.glyph;

  return shape;
}

export function countOutlines(events: readonly RainRabbitEvent[]): number {
  return events.filter((event) => event.shape === RAIN_RABBIT.outline).length;
}

export function canAddOutline(events: readonly RainRabbitEvent[]): boolean {
  return countOutlines(events) < RAIN_RABBIT_TUNING.maxOutlines;
}

export function scheduleNext(now: number, random: Random): number {
  return now + between(RAIN_RABBIT_TUNING.intervalMs, random);
}

/** Page-px top of an outline box: inside the visible part of the section, fully on screen. */
function outlineTop(
  target: TaggedSection,
  scrollY: number,
  viewportHeight: number,
  random: Random,
): number {
  const boxHeight = RAIN_RABBIT_TUNING.outline.grid * RAIN_RABBIT_TUNING.outline.fontPx;
  const from = Math.max(target.top, scrollY);
  const to = Math.min(target.bottom, scrollY + viewportHeight) - boxHeight;
  const top = to <= from ? from : from + random() * (to - from);

  return top;
}

export function spawnEvent({
  targets,
  now,
  scrollY,
  viewport,
  cellCount,
  random,
  allowOutline = true,
}: SpawnOptions): RainRabbitEvent | null {
  const target = targets[Math.floor(random() * targets.length)];
  if (!target) {
    return null;
  }
  const side = random() < RAIN_RABBIT_TUNING.leftChance ? GUTTER_SIDE.left : GUTTER_SIDE.right;
  const preferred = resolveShape(target.mode, random);
  const outlineBlocked = preferred === RAIN_RABBIT.outline && !allowOutline;
  const fits =
    !outlineBlocked && gutterX(viewport.width, shapeBoxWidth(preferred), side, random) !== null;
  const shape = fits ? preferred : RAIN_RABBIT.glyph;
  const x = gutterX(viewport.width, shapeBoxWidth(shape), side, random);
  if (x === null) {
    return null;
  }
  const isGlyph = shape === RAIN_RABBIT.glyph;
  const top = isGlyph
    ? scrollY - shapeBoxWidth(shape)
    : outlineTop(target, scrollY, viewport.height, random);
  const glyphs = randomGlyphs(
    isGlyph ? RAIN_RABBIT_TUNING.glyph.trail : cellCount,
    RAIN_GLYPHS,
    random,
  );

  return { shape, x, top, startedAt: now, glyphs };
}

/** Page-px y of a glyph stream's head. */
export function glyphHeadY(event: RainRabbitEvent, now: number): number {
  return event.top + (now - event.startedAt) * RAIN_RABBIT_TUNING.glyph.speedPxPerMs;
}

function outlineFadeFrom(index: number): number {
  return (
    RAIN_RABBIT_TUNING.outline.inMs +
    RAIN_RABBIT_TUNING.outline.holdMs +
    (index % RAIN_RABBIT_TUNING.outline.staggerEvery) * RAIN_RABBIT_TUNING.outline.staggerMs
  );
}

/** Rows light up top to bottom during `inMs`, hold, then fade out slightly staggered. */
export function outlineCellAlpha(cell: RabbitCell, index: number, elapsedMs: number): number {
  const appearAt = (cell.row / RAIN_RABBIT_TUNING.outline.grid) * RAIN_RABBIT_TUNING.outline.inMs;
  if (elapsedMs < appearAt) {
    return 0;
  }
  const fadeFrom = outlineFadeFrom(index);
  if (elapsedMs < fadeFrom) {
    return 1;
  }

  return Math.max(0, 1 - (elapsedMs - fadeFrom) / RAIN_RABBIT_TUNING.outline.outMs);
}

export function outlineDriftRows(elapsedMs: number): number {
  return elapsedMs * RAIN_RABBIT_TUNING.outline.driftRowsPerMs;
}

export function isEventDone(
  event: RainRabbitEvent,
  now: number,
  scrollY: number,
  viewportHeight: number,
): boolean {
  const elapsed = now - event.startedAt;
  if (event.shape === RAIN_RABBIT.outline) {
    return (
      elapsed >
      outlineFadeFrom(RAIN_RABBIT_TUNING.outline.staggerEvery - 1) +
        RAIN_RABBIT_TUNING.outline.outMs
    );
  }
  const belowScreen =
    glyphHeadY(event, now) - scrollY > viewportHeight + shapeBoxWidth(event.shape);

  return belowScreen || elapsed > RAIN_RABBIT_TUNING.glyph.maxMs;
}
