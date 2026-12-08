import { MATRIX_RAIN } from '@/config/matrixRain.config';
import { RAIN_SIDE } from '@/consts/rain.consts';
import type { RainSide } from '@/types/rain.types';
import type { RainBand } from './MatrixRain.types';

function toSide(value: string | undefined): RainSide | null {
  return value === RAIN_SIDE.left || value === RAIN_SIDE.right ? value : null;
}

/** Every `data-rain-band` element in page px, with the side it asks to dim (`data-rain-dim`). */
export function measureBands(): RainBand[] {
  const elements = document.querySelectorAll<HTMLElement>(MATRIX_RAIN.band.selector);

  return Array.from(elements, (element) => {
    const { top, bottom } = element.getBoundingClientRect();

    return {
      // Whole px: sub-pixel layout jitter must not count as the band moving.
      top: Math.round(top + window.scrollY),
      bottom: Math.round(bottom + window.scrollY),
      dim: toSide(element.dataset.rainDim),
    };
  });
}
