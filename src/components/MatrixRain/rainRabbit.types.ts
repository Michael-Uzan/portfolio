import type { CanvasSize } from '@/types/canvas.types';
import type { Random } from '@/types/random.types';
import type { RainRabbitMode, RainRabbitShape } from '@/types/rabbit.types';

/** A cell of the outline grid the rabbit's stroke passes through. */
export interface RabbitCell {
  col: number;
  row: number;
}

/** A section tagged `data-rain-rabbit`, in page px. */
export interface TaggedSection {
  mode: RainRabbitMode;
  top: number;
  bottom: number;
}

/** One rain rabbit. `x` is screen px; `top` is page px (glyph: where the head starts; outline: box top). */
export interface RainRabbitEvent {
  shape: RainRabbitShape;
  x: number;
  top: number;
  startedAt: number;
  /** Glyph: the trail above the head. Outline: one glyph per mask cell. Re-rolled while drawing. */
  glyphs: string[];
}

export interface SpawnOptions {
  targets: readonly TaggedSection[];
  now: number;
  scrollY: number;
  viewport: CanvasSize;
  cellCount: number;
  random: Random;
  /** False forces the glyph shape (an outline is already live). Defaults to true. */
  allowOutline?: boolean;
}

export interface RabbitArt {
  icon: Path2D;
  mask: RabbitCell[];
}

export interface RainRabbit {
  draw: (ctx: CanvasRenderingContext2D, now: number, viewport: CanvasSize, scrollY: number) => void;
}
