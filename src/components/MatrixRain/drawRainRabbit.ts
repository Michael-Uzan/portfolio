import { MATRIX_RAIN } from '@/config/matrixRain.config';
import { RABBIT_COLORS, RAIN_RABBIT_TUNING } from '@/config/rabbit.config';
import { RABBIT_ICON_SIZE, RAIN_RABBIT } from '@/consts/rabbit.consts';
import type { Random } from '@/types/random.types';
import { randomGlyph } from '@/utils/random.utils';
import type { RabbitArt, RabbitCell, RainRabbitEvent } from './rainRabbit.types';
import {
  glyphHeadY,
  outlineCellAlpha,
  outlineDriftRows,
  RAIN_RABBIT_GLYPHS,
  shapeBoxWidth,
} from './rainRabbit.utils';

const { alpha, glyph, outline } = RAIN_RABBIT_TUNING;

/** A rain stream whose head is the rabbit icon: fading green trail above a dark gray rabbit. */
function drawGlyphStream(
  ctx: CanvasRenderingContext2D,
  event: RainRabbitEvent,
  now: number,
  scrollY: number,
  icon: Path2D,
): void {
  const box = shapeBoxWidth(event.shape);
  const headY = glyphHeadY(event, now) - scrollY;
  const trailX = event.x + (box - glyph.fontPx) / 2;
  ctx.font = `${glyph.fontPx}px ${MATRIX_RAIN.fontFamily}`;
  ctx.fillStyle = MATRIX_RAIN.trailColor;
  event.glyphs.forEach((char, index) => {
    ctx.globalAlpha = glyph.trailAlpha * (1 - index / event.glyphs.length);
    ctx.fillText(char, trailX, headY - index * glyph.fontPx);
  });
  const scale = box / RABBIT_ICON_SIZE;
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = RABBIT_COLORS.gray;
  ctx.lineWidth = glyph.strokeWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.translate(event.x, headY);
  ctx.scale(scale, scale);
  ctx.stroke(icon);
}

/** Glyphs light up in the rabbit's shape, drift down a little, then dissolve. */
function drawOutline(
  ctx: CanvasRenderingContext2D,
  event: RainRabbitEvent,
  now: number,
  scrollY: number,
  mask: readonly RabbitCell[],
  random: Random,
): void {
  const elapsed = now - event.startedAt;
  const drift = outlineDriftRows(elapsed);
  ctx.font = `${outline.fontPx}px ${MATRIX_RAIN.fontFamily}`;
  ctx.fillStyle = RABBIT_COLORS.gray;
  mask.forEach((cell, index) => {
    const cellAlpha = outlineCellAlpha(cell, index, elapsed);
    if (cellAlpha <= 0) {
      return;
    }
    if (random() < outline.rerollChance) {
      event.glyphs[index] = randomGlyph(RAIN_RABBIT_GLYPHS, random);
    }
    ctx.globalAlpha = outline.alpha * cellAlpha;
    ctx.fillText(
      event.glyphs[index] ?? '',
      event.x + cell.col * outline.fontPx,
      event.top + (cell.row + drift) * outline.fontPx - scrollY,
    );
  });
}

export function drawRainRabbit(
  ctx: CanvasRenderingContext2D,
  event: RainRabbitEvent,
  now: number,
  scrollY: number,
  art: RabbitArt,
  random: Random,
): void {
  ctx.save();
  if (event.shape === RAIN_RABBIT.glyph) {
    drawGlyphStream(ctx, event, now, scrollY, art.icon);
  } else {
    drawOutline(ctx, event, now, scrollY, art.mask, random);
  }
  ctx.restore();
}
