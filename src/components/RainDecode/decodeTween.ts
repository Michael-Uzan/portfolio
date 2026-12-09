import { RAIN_DECODE } from '@/config/rainDecode.config';
import type { DecodeTime, DecodeTiming } from './RainDecode.types';

export function isTimedDecode(timing: DecodeTiming): timing is DecodeTime {
  return 'durationS' in timing;
}

/** Tween vars that take `progress` from 0 to 1: scrubbed by scroll, or over a set time. */
export function decodeTweenVars(
  timing: DecodeTiming,
  trigger: Element,
  draw: () => void,
): gsap.TweenVars {
  const base = { progress: 1, ease: 'none', onUpdate: draw };
  if (isTimedDecode(timing)) {
    return { ...base, duration: timing.durationS, delay: timing.delayS };
  }

  return {
    ...base,
    scrollTrigger: { trigger, start: timing.start, end: timing.end, scrub: RAIN_DECODE.scrub },
  };
}

/** A stable dependency for `useGSAP`: changes only when the timing does. */
export function decodeTimingKey(timing: DecodeTiming): string {
  return isTimedDecode(timing)
    ? `time:${String(timing.durationS)}:${String(timing.delayS ?? 0)}`
    : `scroll:${timing.start}:${timing.end}`;
}
