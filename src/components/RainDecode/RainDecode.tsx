import { useRef } from 'react';
import { cn } from '@/lib/utils';
import type { DecodeTiming } from './RainDecode.types';
import { useRainDecode } from './useRainDecode';

type RainDecodeProps = DecodeTiming & {
  /** Sets the layer: behind the content to uncover an image, above it to uncover text. */
  className?: string;
};

/**
 * Black curtain that rain "decodes" away as its section scrolls in (or over `durationS`, for a page
 * load-in). Fills the nearest positioned parent.
 */
export const RainDecode = ({ className, ...timing }: RainDecodeProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useRainDecode({ canvasRef, ...timing });

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-rain-decode
      className={cn('pointer-events-none absolute inset-0 block h-full w-full', className)}
    />
  );
};
