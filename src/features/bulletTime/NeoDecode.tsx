import { useRef } from 'react';
import { useNeoDecode } from './useNeoDecode';

/** Black cover over Neo that rain "decodes" away as the section scrolls in. Sits above the photo, under the page rain. */
export const NeoDecode = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useNeoDecode({ canvasRef });

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-20 block h-full w-full"
    />
  );
};
