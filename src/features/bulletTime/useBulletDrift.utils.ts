import gsap from 'gsap';
import { BULLET_TIME } from '@/config/bulletTime.config';
import type { GroupSpec } from '@/types/bulletTime.types';

const { ease, yPeriodRatio, pulsePeriodRatio } = BULLET_TIME.drift;

function loop(el: Element, vars: gsap.TweenVars, durationS: number): gsap.core.Tween {
  return gsap
    .to(el, { ...vars, duration: durationS, ease, repeat: -1, yoyo: true })
    .progress(Math.random() * BULLET_TIME.maxStartProgress);
}

/** Slow, bounded sway for a group and for every dot inside it. Returns every tween so they can be stopped together. */
export function createGroupTweens(root: Element, spec: GroupSpec): gsap.core.Tween[] {
  const group = root.querySelector(`[data-group="${spec.id}"]`);
  if (!group) {
    return [];
  }
  const tweens = [
    loop(group, { x: spec.drift.x }, spec.durationS),
    loop(group, { y: spec.drift.y }, spec.durationS * yPeriodRatio),
  ];
  for (const dot of spec.dots) {
    const el = group.querySelector(`[data-dot="${dot.id}"]`);
    if (!el) {
      continue;
    }
    tweens.push(
      loop(el, { x: dot.sway.x }, dot.durationS),
      loop(el, { y: dot.sway.y }, dot.durationS * yPeriodRatio),
    );
    if (dot.pulse) {
      tweens.push(loop(el, { scale: BULLET_TIME.pulseScale }, dot.durationS * pulsePeriodRatio));
    }
  }

  return tweens;
}
