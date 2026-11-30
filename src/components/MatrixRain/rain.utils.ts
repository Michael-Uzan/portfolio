import { MATRIX_RAIN } from '@/config/matrixRain.config';
import type { CanvasSize } from '@/types/canvas.types';
import type { RainColumn, RainState } from './MatrixRain.types';
import { glyphAt, streakX } from './rain';

const { headColor, headGlow, trailColor, fontFamily } = MATRIX_RAIN;

/** A streak head reaching the viewport: its page row and a streak id that stays put as it falls. */
interface VisibleHead {
  row: number;
  streak: number;
}

/** Heads of a column that reach the viewport; long columns repeat every `period` px. */
function visibleHeads(column: RainColumn, scrollY: number, viewportHeight: number): VisibleHead[] {
  const { fontSize, period, trail } = column;
  const first = Math.floor(column.y) * fontSize;
  if (!column.long) {
    return [{ row: Math.floor(column.y), streak: 0 }];
  }
  const heads: VisibleHead[] = [];
  let repeat = Math.max(0, Math.ceil((scrollY - fontSize - first) / period));
  for (
    let top = first + repeat * period;
    top - trail * fontSize <= scrollY + viewportHeight;
    top += period, repeat++
  ) {
    heads.push({ row: Math.floor(top / fontSize), streak: repeat - column.wraps });
  }

  return heads;
}

/**
 * Clears the canvas, then paints each on-screen stream: a glowing white head and a green trail
 * that fades with distance. Columns live in page space, so `scrollY` shifts them into view.
 */
export function drawFrame(
  ctx: CanvasRenderingContext2D,
  rain: RainState,
  { width, height }: CanvasSize,
  scrollY: number,
): void {
  ctx.clearRect(0, 0, width, height);
  ctx.shadowColor = headColor;
  let font = 0;
  for (const column of rain.columns) {
    const { fontSize, trail } = column;
    const heads = visibleHeads(column, scrollY, height);
    if (heads.length === 0) {
      continue;
    }
    // Columns are sorted by depth, so the font only changes a few times per frame.
    if (fontSize !== font) {
      font = fontSize;
      ctx.font = `${font}px ${fontFamily}`;
    }
    // Short columns overshoot the home bottom before they restart; cut them there so they never spill.
    const floor = column.long ? Infinity : column.bound - scrollY;
    for (const { row: headRow, streak } of heads) {
      const x = streakX(column, streak);
      const headY = headRow * fontSize - scrollY;
      if (headY < -fontSize || headY - trail * fontSize > height) {
        continue;
      }
      ctx.shadowBlur = 0;
      ctx.fillStyle = trailColor;
      for (let i = trail - 1; i >= 1; i--) {
        const y = headY - i * fontSize;
        if (y + fontSize < 0 || y > height || y + fontSize > floor) {
          continue;
        }
        ctx.globalAlpha = column.alpha * (1 - i / trail);
        ctx.fillText(
          column.long ? glyphAt(column.seed, headRow - i) : (column.glyphs[i] ?? ''),
          x,
          y,
        );
      }
      if (headY + fontSize > floor) {
        continue;
      }
      ctx.globalAlpha = column.alpha;
      ctx.shadowBlur = headGlow;
      ctx.fillStyle = headColor;
      ctx.fillText(
        column.long ? glyphAt(column.seed, headRow) : (column.glyphs[0] ?? ''),
        x,
        headY,
      );
    }
  }
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
}

/** Page-space height the short columns fall through: the home section, or the viewport without one. */
export function measureBounds(): { home: number } {
  const home =
    document.querySelector<HTMLElement>(MATRIX_RAIN.homeSelector)?.offsetHeight ??
    window.innerHeight;

  return { home };
}
