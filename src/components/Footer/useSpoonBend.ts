import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import type { RefObject } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { bendLines } from './useSpoonBend.utils';

gsap.registerPlugin(useGSAP);

/** Returns a function that bends the quote once; does nothing with reduced motion. */
export function useSpoonBend(scope: RefObject<HTMLElement | null>): (root: HTMLElement) => void {
  const reducedMotion = usePrefersReducedMotion();
  const { contextSafe } = useGSAP({ scope });

  return contextSafe((root: HTMLElement) => {
    if (!reducedMotion) {
      bendLines(root);
    }
  });
}
