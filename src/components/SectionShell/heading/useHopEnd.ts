import { useLayoutEffect, type RefObject } from 'react';
import { EYEBROW_RABBIT_TUNING } from '@/config/rabbit.config';

/** Sets `--hop-end` to just past the eyebrow text, so the hop ends sitting after the last letter. */
export function useHopEnd(ref: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const rabbit = ref.current;
    const line = rabbit?.parentElement;
    if (!rabbit || !line) {
      return;
    }
    rabbit.style.setProperty('--hop-end', `${line.offsetWidth + EYEBROW_RABBIT_TUNING.hopGapPx}px`);
  }, [ref]);
}
