import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useEffect, useRef, type RefObject } from 'react';
import type { GroupSpec } from '@/types/bulletTime.types';
import { createGroupTweens } from './useBulletDrift.utils';

gsap.registerPlugin(useGSAP);

interface UseBulletDriftOptions {
  scopeRef: RefObject<HTMLElement | null>;
  specs: readonly GroupSpec[];
  /** Changes on respawn, which restarts the drift for the new bullets. */
  round: number;
  enabled: boolean;
  paused: boolean;
}

/**
 * Sways every group and its dots. `holdGroup` pauses one group while it is pressed so the click lands;
 * `releaseGroup` lets it drift again (the press became a scroll); `freezeGroup` stops it for good.
 */
export function useBulletDrift({ scopeRef, specs, round, enabled, paused }: UseBulletDriftOptions) {
  const tweensRef = useRef(new Map<string, gsap.core.Tween[]>());
  const pausedRef = useRef(paused);

  useGSAP(
    () => {
      tweensRef.current = new Map();
      if (!enabled) {
        return;
      }
      const root = scopeRef.current;
      if (!root) {
        return;
      }
      for (const spec of specs) {
        tweensRef.current.set(spec.id, createGroupTweens(root, spec));
      }
    },
    { scope: scopeRef, dependencies: [round, enabled, specs], revertOnUpdate: true },
  );

  useEffect(() => {
    pausedRef.current = paused;
    tweensRef.current.forEach((tweens) => {
      tweens.forEach((tween) => {
        tween.paused(paused);
      });
    });
  }, [paused, round, enabled]);

  const holdGroup = (id: string) => {
    tweensRef.current.get(id)?.forEach((tween) => {
      tween.pause();
    });
  };

  const releaseGroup = (id: string) => {
    if (pausedRef.current) {
      return;
    }
    tweensRef.current.get(id)?.forEach((tween) => {
      tween.resume();
    });
  };

  const freezeGroup = (id: string) => {
    tweensRef.current.get(id)?.forEach((tween) => {
      tween.kill();
    });
    tweensRef.current.delete(id);
  };

  return { holdGroup, releaseGroup, freezeGroup };
}
