import { useEffect, useState } from 'react';
import { TYPING } from '@/config/journey.config';
import { typedSlice } from './decode.utils';

/** Types `text` one character per tick. `play` is read at mount: mount the typing element when it should start. `onDone` should be stable (a state setter). */
export function useTypedText(text: string, play: boolean, onDone?: () => void): string {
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
    }, TYPING.charMs);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [text, play, onDone]);

  return count === null ? text : typedSlice(text, count);
}
