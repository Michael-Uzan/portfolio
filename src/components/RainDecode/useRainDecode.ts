import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RAIN_DECODE } from '@/config/rainDecode.config';
import { useWindowSize } from '@/hooks/useWindowSize';
import { resizeCanvas } from '@/utils/canvas.utils';
import { createSeededRandom } from '@/utils/random.utils';
import { decodeTimingKey, decodeTweenVars } from './decodeTween';
import { createDecodeColumns, drawDecode } from './rainDecode.utils';
import type { RainDecodeOptions } from './RainDecode.types';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Scrubs the decode cover with scroll: hidden as the section enters, clear by `end`. With `durationS`
 * it clears over time from mount instead (no ScrollTrigger).
 * The canvas fills the section, so it is its own trigger (the section ref isn't attached yet when this runs).
 */
export function useRainDecode({ canvasRef, ...timing }: RainDecodeOptions): void {
  const { width, height } = useWindowSize();
  const timingKey = decodeTimingKey(timing);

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
      gsap.to(state, decodeTweenVars(timing, canvas, draw));
    },
    { scope: canvasRef, dependencies: [width, height, timingKey], revertOnUpdate: true },
  );
}
