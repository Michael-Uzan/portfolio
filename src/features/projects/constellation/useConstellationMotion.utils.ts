import { gsap } from '@/lib/gsap';
import { BINARY } from '@/config/binary.config';
import { SPOKE } from '@/config/projects.config';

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
