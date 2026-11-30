import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { NEO_DECODE } from '@/config/bulletTime.config';
import { useWindowSize } from '@/hooks/useWindowSize';
import { resizeCanvas } from '@/utils/canvas.utils';
import { createSeededRandom } from '@/utils/random.utils';
import { createDecodeColumns, drawDecode } from './neoDecode.utils';
import type { NeoDecodeOptions } from './useNeoDecode.types';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Scrubs the decode cover with scroll: Neo is hidden as the section enters and clear once it is in view.
 * The canvas fills the section, so it is its own trigger (the section ref isn't attached yet when this runs).
 */
export function useNeoDecode({ canvasRef }: NeoDecodeOptions): void {
  const { width, height } = useWindowSize();

  useGSAP(
    () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) {
        return;
      }

      const size = resizeCanvas(canvas, ctx);
      const columns = createDecodeColumns(size.width, createSeededRandom(NEO_DECODE.seed));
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
          start: NEO_DECODE.start,
          end: NEO_DECODE.end,
          scrub: NEO_DECODE.scrub,
        },
      });
    },
    { scope: canvasRef, dependencies: [width, height], revertOnUpdate: true },
  );
}
