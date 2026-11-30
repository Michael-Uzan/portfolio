import { NEO_DECODE, NEO_IMAGE } from '@/config/bulletTime.config';
import { MATRIX_RAIN } from '@/config/matrixRain.config';
import type { DecodeColumn, DecodePositions } from '@/types/bulletTime.types';
import type { CanvasSize } from '@/types/canvas.types';
import type { Random } from '@/types/random.types';
import { clamp } from '@/utils/math.utils';
import { between, intBetween, randomGlyph } from '@/utils/random.utils';

const {
  columnWidthPx,
  fontSizePx,
  trailRows,
  glyphCount,
  delay,
  span,
  smoothRadius,
  featherRatio,
  leadPx,
  topFadePx,
  coverColor,
} = NEO_DECODE;
const { headColor, headGlow, trailColor, fontFamily } = MATRIX_RAIN;

export const DECODE_GLYPHS = Array.from(MATRIX_RAIN.glyphs);

/** Fades the Neo photo into black at both ends. */
export const NEO_FADE_MASK = `linear-gradient(to bottom, transparent, black ${NEO_IMAGE.fadePct}%, black ${100 - NEO_IMAGE.fadePct}%, transparent)`;

/** Averages each value with `radius` neighbours on each side (fewer at the ends). */
export function smoothNeighbours(values: readonly number[], radius: number): number[] {
  return values.map((_, index) => {
    const neighbours = values.slice(Math.max(0, index - radius), index + radius + 1);

    return neighbours.reduce((sum, value) => sum + value, 0) / neighbours.length;
  });
}

/** One column per strip of the screen; timings are smoothed across neighbours so the edge moves as a wave. */
export function createDecodeColumns(width: number, random: Random): DecodeColumn[] {
  const count = Math.ceil(width / columnWidthPx);
  const delays = smoothNeighbours(
    Array.from({ length: count }, () => between(delay, random)),
    smoothRadius,
  );
  const spans = smoothNeighbours(
    Array.from({ length: count }, () => between(span, random)),
    smoothRadius,
  );

  return delays.map((start, index) => {
    const glyphs = Array.from({ length: glyphCount }, () => randomGlyph(DECODE_GLYPHS, random));

    return {
      x: index * columnWidthPx,
      delay: start,
      span: spans[index] ?? span[1],
      trailRows: intBetween(trailRows, random),
      leadPx: Math.round(between(leadPx, random)),
      glyphs,
    };
  });
}

/** How far down this column has decoded, from 0 (black) to 1 (clear). */
export function columnReveal(progress: number, column: DecodeColumn): number {
  return clamp((progress - column.delay) / column.span, 0, 1);
}

/**
 * The curtain edge moves the same way in every column (so neighbours stay a smooth wave), with its soft
 * fade above; the rain head runs `leadPx` ahead of it. At 1 the fade has passed the bottom, and the trail with it.
 */
export function columnPositions(
  reveal: number,
  column: DecodeColumn,
  height: number,
): DecodePositions {
  const featherPx = Math.round(height * featherRatio);
  const maxLead = leadPx[1];
  const edgeY = Math.round(reveal * (height + maxLead + featherPx)) - maxLead;
  const headY = edgeY + column.leadPx;
  const fadeTop = edgeY - featherPx;

  return { headY, edgeY, fadeTop };
}

/** A green trail with a glowing white head ending at `headY`; it fades in near the section top. */
function drawTrail(ctx: CanvasRenderingContext2D, column: DecodeColumn, headY: number): void {
  const headRow = Math.floor(headY / fontSizePx);
  for (let row = column.trailRows - 1; row >= 0; row--) {
    const glyph = column.glyphs[(headRow + row) % glyphCount] ?? '';
    const y = headY - (row + 1) * fontSizePx;
    const isHead = row === 0;
    ctx.globalAlpha = (1 - row / column.trailRows) * clamp(y / topFadePx, 0, 1);
    ctx.shadowBlur = isHead ? headGlow : 0;
    ctx.fillStyle = isHead ? headColor : trailColor;
    ctx.fillText(glyph, column.x, y);
  }
}

/** Paints each column at this scroll progress: solid black below the edge, a soft fade above it, rain in front. */
export function drawDecode(
  ctx: CanvasRenderingContext2D,
  { width, height }: CanvasSize,
  columns: readonly DecodeColumn[],
  progress: number,
): void {
  const featherPx = Math.round(height * featherRatio);
  const feather = ctx.createLinearGradient(0, 0, 0, featherPx);
  feather.addColorStop(0, 'transparent');
  feather.addColorStop(1, coverColor);
  ctx.clearRect(0, 0, width, height);
  ctx.font = `${fontSizePx}px ${fontFamily}`;
  ctx.shadowColor = headColor;
  for (const column of columns) {
    const reveal = columnReveal(progress, column);
    const { headY, edgeY, fadeTop } = columnPositions(reveal, column, height);
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    ctx.fillStyle = coverColor;
    ctx.fillRect(column.x, Math.max(0, edgeY), columnWidthPx, Math.max(0, height - edgeY));
    ctx.translate(0, fadeTop);
    ctx.fillStyle = feather;
    ctx.fillRect(column.x, 0, columnWidthPx, featherPx);
    ctx.translate(0, -fadeTop);
    if (reveal > 0 && reveal < 1) {
      drawTrail(ctx, column, headY);
    }
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}
