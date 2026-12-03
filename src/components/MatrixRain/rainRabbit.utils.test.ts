import { describe, expect, it } from 'vitest';
import { RAIN_RABBIT_TUNING } from '@/config/rabbit.config';
import { GUTTER_SIDE, RAIN_RABBIT } from '@/consts/rabbit.consts';
import { createSeededRandom } from '@/utils/random.utils';
import type { RainRabbitEvent, TaggedSection } from './rainRabbit.types';
import {
  gutterX,
  isEventDone,
  outlineCellAlpha,
  rabbitMask,
  resolveShape,
  scheduleNext,
  shapeBoxWidth,
  spawnEvent,
  visibleTargets,
} from './rainRabbit.utils';

const { gutterRatio, intervalMs, outline, glyph } = RAIN_RABBIT_TUNING;
const WIDTHS = [344, 390, 768, 1280, 1920, 3440];
const SHAPES = [RAIN_RABBIT.glyph, RAIN_RABBIT.outline] as const;
const SIDES = [GUTTER_SIDE.left, GUTTER_SIDE.right] as const;
const SEEDS = Array.from({ length: 40 }, (_, i) => i + 1);
function always(value: number): () => number {
  return () => value;
}

function section(mode: TaggedSection['mode'], top: number, bottom: number): TaggedSection {
  return { mode, top, bottom };
}

describe('rabbitMask', () => {
  it('keeps the cells whose centre is on the stroke', () => {
    const cells = rabbitMask((x) => x < 12, 4);
    expect(cells).toHaveLength(8);
    expect(cells.every((cell) => cell.col < 2)).toBe(true);
  });
});

describe('gutterX', () => {
  it('never places a rabbit in the centre strip, on any screen', () => {
    for (const width of WIDTHS) {
      const gutter = width * gutterRatio;
      for (const shape of SHAPES) {
        const box = shapeBoxWidth(shape);
        for (const side of SIDES) {
          for (const seed of SEEDS) {
            const x = gutterX(width, box, side, createSeededRandom(seed));
            if (x === null) {
              continue;
            }
            const inLeft = x >= 0 && x + box <= gutter;
            const inRight = x >= width - gutter && x + box <= width;
            expect(inLeft || inRight).toBe(true);
          }
        }
      }
    }
  });

  it('gives up when the gutter is too narrow for the box', () => {
    expect(
      gutterX(344, shapeBoxWidth(RAIN_RABBIT.outline), GUTTER_SIDE.left, Math.random),
    ).toBeNull();
  });
});

describe('visibleTargets', () => {
  it('keeps only sections showing enough of themselves', () => {
    const sections = [
      section(RAIN_RABBIT.glyph, 0, 500),
      section(RAIN_RABBIT.glyph, 900, 1100),
      section(RAIN_RABBIT.glyph, 1000, 3000),
    ];
    expect(visibleTargets(sections, 1000, 800)).toEqual([sections[2]]);
  });
});

describe('resolveShape', () => {
  it('passes single modes through and splits "both"', () => {
    expect(resolveShape(RAIN_RABBIT.glyph, always(0.9))).toBe(RAIN_RABBIT.glyph);
    expect(resolveShape(RAIN_RABBIT.both, always(0.1))).toBe(RAIN_RABBIT.outline);
    expect(resolveShape(RAIN_RABBIT.both, always(0.9))).toBe(RAIN_RABBIT.glyph);
  });
});

describe('scheduleNext', () => {
  it('waits within the configured interval', () => {
    expect(scheduleNext(1000, always(0))).toBe(1000 + intervalMs[0]);
    expect(scheduleNext(1000, always(1))).toBe(1000 + intervalMs[1]);
  });
});

describe('spawnEvent', () => {
  const viewport = { width: 1920, height: 900 };

  it('spawns nothing without a visible tagged section', () => {
    expect(
      spawnEvent({ targets: [], now: 0, scrollY: 0, viewport, cellCount: 10, random: Math.random }),
    ).toBeNull();
  });

  it('an outline that cannot fit a phone gutter falls back to a glyph stream', () => {
    const event = spawnEvent({
      targets: [section(RAIN_RABBIT.outline, 0, 2000)],
      now: 0,
      scrollY: 0,
      viewport: { width: 390, height: 844 },
      cellCount: 10,
      random: createSeededRandom(3),
    });
    expect(event?.shape).toBe(RAIN_RABBIT.glyph);
  });

  it('allowOutline false turns an outline target into a glyph stream', () => {
    const event = spawnEvent({
      targets: [section(RAIN_RABBIT.outline, 500, 2500)],
      now: 0,
      scrollY: 600,
      viewport,
      cellCount: 42,
      random: createSeededRandom(5),
      allowOutline: false,
    });
    expect(event?.shape).toBe(RAIN_RABBIT.glyph);
    expect(event?.glyphs).toHaveLength(glyph.trail);
  });

  it('an outline gets one glyph per mask cell and fits inside the visible section', () => {
    const event = spawnEvent({
      targets: [section(RAIN_RABBIT.outline, 500, 2500)],
      now: 0,
      scrollY: 600,
      viewport,
      cellCount: 42,
      random: createSeededRandom(5),
    });
    expect(event?.shape).toBe(RAIN_RABBIT.outline);
    expect(event?.glyphs).toHaveLength(42);
    expect(event?.top).toBeGreaterThanOrEqual(600);
    expect((event?.top ?? 0) + outline.grid * outline.fontPx).toBeLessThanOrEqual(
      600 + viewport.height,
    );
  });
});

describe('outlineCellAlpha', () => {
  const cell = { col: 0, row: 9 };

  it('appears top to bottom, holds, then fades out', () => {
    expect(outlineCellAlpha(cell, 0, 0)).toBe(0);
    expect(outlineCellAlpha(cell, 0, outline.inMs)).toBe(1);
    expect(outlineCellAlpha(cell, 0, outline.inMs + outline.holdMs + outline.outMs + 1)).toBe(0);
  });
});

describe('isEventDone', () => {
  const glyphEvent: RainRabbitEvent = {
    shape: RAIN_RABBIT.glyph,
    x: 10,
    top: 0,
    startedAt: 0,
    glyphs: [],
  };

  it('a glyph stream ends once its head leaves the bottom of the screen', () => {
    expect(isEventDone(glyphEvent, 100, 0, 800)).toBe(false);
    expect(isEventDone(glyphEvent, 1000 / glyph.speedPxPerMs, 0, 800)).toBe(true);
  });

  it('a glyph stream gives up after its max time', () => {
    expect(isEventDone(glyphEvent, glyph.maxMs + 1, 100_000, 800)).toBe(true);
  });

  it('an outline ends after its full in/hold/out time', () => {
    const event = { ...glyphEvent, shape: RAIN_RABBIT.outline };
    expect(isEventDone(event, outline.inMs, 0, 800)).toBe(false);
    expect(isEventDone(event, 60_000, 0, 800)).toBe(true);
  });
});
