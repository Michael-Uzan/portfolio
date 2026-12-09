import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useEffect, useRef, type RefObject } from 'react';
import { MOTION_STATE, SPOKE_ATTR } from '../projects.consts';
import type { MotionState } from '../projects.types';
import { createFlowTween, flowTimeScale } from './useConstellationMotion.utils';

gsap.registerPlugin(useGSAP);

interface UseConstellationMotionOptions {
  /** Holds the spokes; each flowing glyph line is `[data-spoke="<slug>"]`. */
  scopeRef: RefObject<HTMLElement | null>;
  motion: MotionState;
  focusedSlug: string | null;
}

/** Glyphs flow along every spoke toward the hub; the focused one flows faster. */
export function useConstellationMotion({
  scopeRef,
  motion,
  focusedSlug,
}: UseConstellationMotionOptions): void {
  const tweensRef = useRef(new Map<string, gsap.core.Tween>());
  const motionRef = useRef(motion);
  const focusedRef = useRef(focusedSlug);

  useGSAP(
    () => {
      tweensRef.current.clear();
      const root = scopeRef.current;
      if (motionRef.current === MOTION_STATE.off || !root) {
        return;
      }
      for (const line of root.querySelectorAll(`[${SPOKE_ATTR}]`)) {
        const slug = line.getAttribute(SPOKE_ATTR) ?? '';
        const tween = createFlowTween(line);
        tween.paused(motionRef.current === MOTION_STATE.paused);
        tween.timeScale(flowTimeScale(focusedRef.current === slug));
        tweensRef.current.set(slug, tween);
      }
    },
    { scope: scopeRef, dependencies: [motion === MOTION_STATE.off], revertOnUpdate: true },
  );

  useEffect(() => {
    motionRef.current = motion;
    focusedRef.current = focusedSlug;
    for (const [slug, tween] of tweensRef.current) {
      tween.paused(motion !== MOTION_STATE.running);
      tween.timeScale(flowTimeScale(focusedSlug === slug));
    }
  }, [motion, focusedSlug]);
}
