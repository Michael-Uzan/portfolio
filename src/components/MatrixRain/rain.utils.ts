import { MATRIX_RAIN } from '@/config/matrixRain.config';
import type { CanvasSize, RainState } from './MatrixRain.types';

const { headColor, headGlow, trailColor } = MATRIX_RAIN;
const FONT_FAMILY = 'ui-monospace, SFMono-Regular, Menlo, monospace';

/**
 * Clears the canvas, then paints each on-screen column: a glowing white head and a green trail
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
    const { fontSize } = column;
    const length = column.glyphs.length;
    const headY = Math.floor(column.y) * fontSize - scrollY;
    if (headY < -fontSize || headY - length * fontSize > height) {
      continue;
    }
    // Columns are sorted by depth, so the font only changes a few times per frame.
    if (fontSize !== font) {
      font = fontSize;
      ctx.font = `${font}px ${FONT_FAMILY}`;
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = trailColor;
    for (let i = column.glyphs.length - 1; i >= 1; i--) {
      const y = headY - i * fontSize;
      if (y + fontSize < 0 || y > height) {
        continue;
      }
      ctx.globalAlpha = column.alpha * (1 - i / length);
      ctx.fillText(column.glyphs[i] ?? '', column.x, y);
    }
    ctx.globalAlpha = column.alpha;
    ctx.shadowBlur = headGlow;
    ctx.fillStyle = headColor;
    ctx.fillText(column.glyphs[0] ?? '', column.x, headY);
  }
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
}

/** Matches the backing store to the element size at device pixel ratio. */
export function resizeCanvas(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): CanvasSize {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.textBaseline = 'top';

  return { width, height };
}

/** Page-space heights the rain falls through: the home section, and the whole document. */
export function measureBounds(): { home: number; page: number } {
  const viewport = window.innerHeight;
  const home =
    document.querySelector<HTMLElement>(MATRIX_RAIN.homeSelector)?.offsetHeight ?? viewport;

  return { home, page: Math.max(document.documentElement.scrollHeight, viewport) };
}
