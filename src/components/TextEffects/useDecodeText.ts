import { useEffect, useState } from 'react';
import { DECODE } from '@/config/textEffects.config';
import { decodeFrame } from '@/utils/decode.utils';

/** While `play` is on, scrambles `text` and settles one character per tick. Returns the frame to show. */
export function useDecodeText(text: string, play: boolean, stepMs: number = DECODE.stepMs): string {
  const [frame, setFrame] = useState<string | null>(null);

  useEffect(() => {
    if (!play) {
      return;
    }
    const length = Array.from(text).length;
    let settled = 0;
    const intervalId = window.setInterval(() => {
      settled += 1;
      const done = settled >= length;
      setFrame(done ? null : decodeFrame(text, settled, Math.random));
      if (done) {
        window.clearInterval(intervalId);
      }
    }, stepMs);

    return () => {
      window.clearInterval(intervalId);
      setFrame(null);
    };
  }, [text, play, stepMs]);

  return frame ?? text;
}
