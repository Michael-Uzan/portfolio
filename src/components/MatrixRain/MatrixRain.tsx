import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { startRain } from './startRain';

/**
 * Fixed full-screen digital rain behind the whole page. Most columns stop at the home section
 * (marked with `data-rain-home`); a few keep falling down the page. Pauses when the tab is hidden.
 * Layers: black backdrop (-z-30), section images (-z-20), rain (-z-10), content. Sections that
 * hold an image must not `isolate`, or the image would cover the rain.
 * Sections tagged data-rain-rabbit get a rare dark-gray rabbit in their side gutters (see rainRabbit.ts).
 */
export const MatrixRain = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      return;
    }

    return startRain(canvas, ctx, reducedMotion);
  }, [reducedMotion]);

  return (
    <>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-30 bg-black" />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 block h-full w-full"
      />
    </>
  );
};
