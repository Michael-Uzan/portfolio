import { MOTION_STATE } from './about.consts';
import type { MotionState, TextSegment } from './about.types';

/** Splits `a **b** c` into plain and highlighted pieces. */
export function splitHighlights(text: string): TextSegment[] {
  return text
    .split('**')
    .map((piece, index) => ({ text: piece, highlight: index % 2 === 1 }))
    .filter((segment) => segment.text !== '');
}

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
