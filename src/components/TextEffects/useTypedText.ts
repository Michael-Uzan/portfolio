import { useEffect, useState } from 'react';
import { TYPING } from '@/config/textEffects.config';
import { typedSlice } from '@/utils/decode.utils';

/** Types `text` one character per tick. `play` is read at mount: mount the typing element when it should start. `onDone` should be stable (a state setter). */
export function useTypedText(
  text: string,
  play: boolean,
  onDone?: () => void,
  charMs: number = TYPING.charMs,
): string {
  const [count, setCount] = useState<number | null>(play ? 0 : null);

  useEffect(() => {
    if (!play) {
      return;
    }
    const length = Array.from(text).length;
    let typed = 0;
    const intervalId = window.setInterval(() => {
      typed += 1;
      const done = typed >= length;
      setCount(done ? null : typed);
      if (done) {
        window.clearInterval(intervalId);
        onDone?.();
      }
    }, charMs);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [text, play, onDone, charMs]);

  return count === null ? text : typedSlice(text, count);
}
