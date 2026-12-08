import { MATRIX_RAIN } from '@/config/matrixRain.config';
import type { CanvasSize } from '@/types/canvas.types';
import { resizeCanvas } from '@/utils/canvas.utils';
import type { RainState } from './MatrixRain.types';
import { createRain, rebound, stepRain } from './rain';
import { drawFrame, measureBounds } from './rain.utils';
import { applyBands } from './rainBands';
import { createRainRabbit } from './rainRabbit';

const { fps, resetChance } = MATRIX_RAIN;
const FRAME_MS = 1000 / fps;

/**
 * Runs the page-wide rain on a fixed canvas: redraws on resize and scroll, pauses when hidden,
 * and under reduced motion paints still frames (redrawn on scroll). Returns a cleanup function.
 */
export function startRain(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  reducedMotion: boolean,
): () => void {
  let rain: RainState = { columns: [] };
  let size: CanvasSize = { width: 0, height: 0 };
  let lastFrame = 0;
  let frameId = 0;
  let scrollFrameId = 0;
  // Reduced motion paints still frames only, so it never gets rain rabbits.
  const rabbit = reducedMotion ? null : createRainRabbit();

  function draw() {
    drawFrame(ctx, rain, size, window.scrollY);
  }

  function resize() {
    const width = size.width;
    size = resizeCanvas(canvas, ctx);
    const bounds = measureBounds();
    // A resized home section keeps the drops where they are; only the width rebuilds the rain.
    rain =
      size.width === width
        ? rebound(rain, bounds)
        : createRain({ width: size.width, home: bounds.home });
    rain = applyBands(rain, bounds.bands ?? [], size.width);
    if (reducedMotion) {
      draw();
    }
  }

  // A pill choice flips `data-rain-dim`; re-read the bands so the other half fades right away.
  function rebandOnly() {
    rain = applyBands(rain, measureBounds().bands ?? [], size.width);
    if (reducedMotion) {
      draw();
    }
  }

  function tick(time: number) {
    frameId = requestAnimationFrame(tick);
    if (document.hidden || time - lastFrame < FRAME_MS) {
      return;
    }
    lastFrame = time;
    draw();
    rabbit?.draw(ctx, time, size, window.scrollY);
    rain = stepRain(rain, { resetChance });
  }

  function onScroll() {
    cancelAnimationFrame(scrollFrameId);
    scrollFrameId = requestAnimationFrame(draw);
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  // The canvas is viewport-sized, so the body is what notices the home section resizing.
  resizeObserver.observe(document.body);
  const dimObserver = new MutationObserver(rebandOnly);
  dimObserver.observe(document.body, {
    subtree: true,
    attributeFilter: [MATRIX_RAIN.band.dimAttribute],
  });
  resize();
  if (reducedMotion) {
    window.addEventListener('scroll', onScroll, { passive: true });
  } else {
    frameId = requestAnimationFrame(tick);
  }

  return () => {
    cancelAnimationFrame(frameId);
    cancelAnimationFrame(scrollFrameId);
    window.removeEventListener('scroll', onScroll);
    resizeObserver.disconnect();
    dimObserver.disconnect();
  };
}
