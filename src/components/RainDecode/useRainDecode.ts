import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RAIN_DECODE } from '@/config/rainDecode.config';
import { useWindowSize } from '@/hooks/useWindowSize';
import { resizeCanvas } from '@/utils/canvas.utils';
import { createSeededRandom } from '@/utils/random.utils';
import { createDecodeColumns, drawDecode } from './rainDecode.utils';
import type { RainDecodeOptions } from './RainDecode.types';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Scrubs the decode cover with scroll: hidden as the section enters, clear by `end`.
 * The canvas fills the section, so it is its own trigger (the section ref isn't attached yet when this runs).
 */
export function useRainDecode({ canvasRef, start, end }: RainDecodeOptions): void {
  const { width, height } = useWindowSize();

  useGSAP(
    () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) {
        return;
      }

      const size = resizeCanvas(canvas, ctx);
      const columns = createDecodeColumns(size.width, createSeededRandom(RAIN_DECODE.seed));
      const state = { progress: 0 };
      const draw = () => {
        drawDecode(ctx, size, columns, state.progress);
      };
      draw();
      gsap.to(state, {
        progress: 1,
        ease: 'none',
        onUpdate: draw,
        scrollTrigger: {
          trigger: canvas,
          start: start,
          end: end,
          scrub: RAIN_DECODE.scrub,
        },
      });
    },
    { scope: canvasRef, dependencies: [width, height, start, end], revertOnUpdate: true },
  );
}
