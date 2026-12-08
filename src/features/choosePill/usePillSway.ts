import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useEffect, useRef, type RefObject } from 'react';
import { PILL_SPOTS, PILL_SWAY } from '@/config/choosePill.config';
import { PILL } from './choosePill.consts';
import type { Pill } from './choosePill.types';
import { createSwayTween } from './usePillSway.utils';

gsap.registerPlugin(useGSAP);

interface UsePillSwayOptions {
  /** Holds the pills; each swaying element is `[data-pill-sway="red|blue"]`. */
  scopeRef: RefObject<HTMLElement | null>;
  /** The picked pill; the other one rests still. */
  chosen: Pill | null;
  enabled: boolean;
  /** Off-screen: the tweens pause. */
  paused: boolean;
}

/** Sways both pills out of phase; the pill that was not picked stops at its resting angle. */
export function usePillSway({ scopeRef, chosen, enabled, paused }: UsePillSwayOptions): void {
  const tweensRef = useRef<gsap.core.Tween[]>([]);
  const pausedRef = useRef(paused);

  useGSAP(
    () => {
      tweensRef.current = [];
      const root = scopeRef.current;
      if (!enabled || !root) {
        return;
      }
      for (const pill of [PILL.red, PILL.blue]) {
        const element = root.querySelector(`[data-pill-sway="${pill}"]`);
        if (!element || (chosen !== null && chosen !== pill)) {
          continue;
        }
        // Out of phase only while both pills sway; a picked pill starts swaying at once.
        const delayS = chosen === null && pill === PILL.blue ? PILL_SWAY.phaseS : 0;
        const tween = createSwayTween(element, PILL_SPOTS[pill].rotateDeg, delayS);
        tween.paused(pausedRef.current);
        tweensRef.current.push(tween);
      }
    },
    { scope: scopeRef, dependencies: [chosen, enabled], revertOnUpdate: true },
  );

  useEffect(() => {
    pausedRef.current = paused;
    for (const tween of tweensRef.current) {
      tween.paused(paused);
    }
  }, [paused]);
}
