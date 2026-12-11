import { gsap } from '@/lib/gsap';
import { BULLET_TIME } from '@/config/bulletTime.config';
import type { GroupSpec } from '@/types/bulletTime.types';

function loop(element: Element, vars: gsap.TweenVars, durationS: number): gsap.core.Tween {
  return gsap
    .to(element, {
      ...vars,
      duration: durationS,
      ease: BULLET_TIME.drift.ease,
      repeat: -1,
      yoyo: true,
    })
    .progress(Math.random() * BULLET_TIME.maxStartProgress);
}

/** Slow, bounded sway for a group and for every dot inside it. Returns every tween so they can be stopped together. */
export function createGroupTweens(root: Element, spec: GroupSpec): gsap.core.Tween[] {
  const { yPeriodRatio, pulsePeriodRatio } = BULLET_TIME.drift;
  const group = root.querySelector(`[data-group="${spec.id}"]`);
  if (!group) {
    return [];
  }
  const tweens = [
    loop(group, { x: spec.drift.x }, spec.durationS),
    loop(group, { y: spec.drift.y }, spec.durationS * yPeriodRatio),
  ];
  for (const dot of spec.dots) {
    const element = group.querySelector(`[data-dot="${dot.id}"]`);
    if (!element) {
      continue;
    }
    tweens.push(
      loop(element, { x: dot.sway.x }, dot.durationS),
      loop(element, { y: dot.sway.y }, dot.durationS * yPeriodRatio),
    );
    if (dot.pulse) {
      tweens.push(
        loop(element, { scale: BULLET_TIME.pulseScale }, dot.durationS * pulsePeriodRatio),
      );
    }
  }

  return tweens;
}
