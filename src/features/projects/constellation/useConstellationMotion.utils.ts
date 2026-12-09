import gsap from 'gsap';
import { BINARY } from '@/config/binary.config';
import { SPOKE } from '@/config/projects.config';
import { MOTION_STATE } from '../projects.consts';
import type { MotionState } from '../projects.types';

/** Reduced motion: a still frame. Off screen: everything holds. */
export function motionState(reducedMotion: boolean, inView: boolean): MotionState {
  if (reducedMotion) {
    return MOTION_STATE.off;
  }

  return inView ? MOTION_STATE.running : MOTION_STATE.paused;
}

/** The focused spoke flows faster. */
export function flowTimeScale(focused: boolean): number {
  return focused ? SPOKE.flowS / SPOKE.hotFlowS : 1;
}

/** Glyphs slide toward the hub: the text starts one shift early and ends where it normally starts. */
export function createFlowTween(textPath: Element): gsap.core.Tween {
  return gsap.fromTo(
    textPath,
    { attr: { startOffset: -SPOKE.flowShiftPx } },
    { attr: { startOffset: 0 }, duration: SPOKE.flowS, ease: 'none', repeat: -1 },
  );
}

/** Extra glyphs a spoke needs so the shifted start still reaches the hub. */
export function flowPadDigits(): number {
  return Math.ceil(SPOKE.flowShiftPx / BINARY.charPx);
}
