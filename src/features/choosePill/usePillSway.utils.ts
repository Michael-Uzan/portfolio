import { gsap } from '@/lib/gsap';
import { PILL_SWAY } from '@/config/choosePill.config';

/**
 * Slow endless sway around the pill's resting angle, plus a small drift. One loop goes rest → one
 * side → other side → rest, so it starts where the pill already is and never jumps when (re)created.
 */
export function createSwayTween(
  element: Element,
  restDeg: number,
  delayS: number,
): gsap.core.Tween {
  const { rotateDeg, driftPx, durationS, ease } = PILL_SWAY;
  const halfS = durationS / 2;

  return gsap.to(element, {
    keyframes: [
      { rotation: restDeg + rotateDeg, y: driftPx, duration: halfS, ease },
      { rotation: restDeg - rotateDeg, y: -driftPx, duration: durationS, ease },
      { rotation: restDeg, y: 0, duration: halfS, ease },
    ],
    delay: delayS,
    repeat: -1,
  });
}
