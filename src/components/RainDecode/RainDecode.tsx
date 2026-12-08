import { useRef } from 'react';
import { cn } from '@/lib/utils';
import type { DecodeScroll } from './RainDecode.types';
import { useRainDecode } from './useRainDecode';

interface RainDecodeProps extends DecodeScroll {
  /** Sets the layer: behind the content to uncover an image, above it to uncover text. */
  className?: string;
}

/** Black curtain that rain "decodes" away as its section scrolls in. Fills the nearest positioned parent. */
export const RainDecode = ({ start, end, className }: RainDecodeProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useRainDecode({ canvasRef, start, end });

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-rain-decode
      className={cn('pointer-events-none absolute inset-0 block h-full w-full', className)}
    />
  );
};
