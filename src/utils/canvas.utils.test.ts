import { afterEach, describe, expect, it, vi } from 'vitest';
import { resizeCanvas } from './canvas.utils';

function createCanvas(clientWidth: number, clientHeight: number) {
  const canvas = document.createElement('canvas');
  Object.defineProperties(canvas, {
    clientWidth: { value: clientWidth },
    clientHeight: { value: clientHeight },
  });
  const setTransform = vi.fn();
  const ctx = { setTransform } as unknown as CanvasRenderingContext2D;

  return { canvas, ctx, setTransform };
}

describe('resizeCanvas', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('scales the backing store by the device pixel ratio and returns the CSS size', () => {
    vi.stubGlobal('devicePixelRatio', 2);
    const { canvas, ctx, setTransform } = createCanvas(100, 50);

    const size = resizeCanvas(canvas, ctx);

    expect(size).toEqual({ width: 100, height: 50 });
    expect(canvas.width).toBe(200);
    expect(canvas.height).toBe(100);
    expect(setTransform).toHaveBeenCalledWith(2, 0, 0, 2, 0, 0);
    expect(ctx.textBaseline).toBe('top');
  });

  it('treats a missing device pixel ratio as 1', () => {
    vi.stubGlobal('devicePixelRatio', 0);
    const { canvas, ctx, setTransform } = createCanvas(100, 50);

    resizeCanvas(canvas, ctx);

    expect(canvas.width).toBe(100);
    expect(canvas.height).toBe(50);
    expect(setTransform).toHaveBeenCalledWith(1, 0, 0, 1, 0, 0);
  });
});
