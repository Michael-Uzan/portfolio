import { MOTION_STATE } from './about.consts';
import type { MotionState } from './about.types';

/** `60%` → 60; null for text that is not just a percentage. */
export function percentValue(text: string): number | null {
  const match = /^(\d+)%$/.exec(text);

  return match ? Number(match[1]) : null;
}

export function motionState(arrived: boolean, reducedMotion: boolean): MotionState {
  if (reducedMotion) {
    return MOTION_STATE.rest;
  }

  return arrived ? MOTION_STATE.play : MOTION_STATE.hidden;
}
