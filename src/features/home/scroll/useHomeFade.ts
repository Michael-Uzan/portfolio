import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HOME_FADE } from '../home.config';
import { applyHomeFade } from './useHomeFade.utils';
import type { HomeFadeOptions } from './useHomeFade.types';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Scrubs Home into black as it scrolls away: content fades and blurs while a black veil covers it. */
export function useHomeFade({ sectionRef, contentRef, veilRef, enabled }: HomeFadeOptions): void {
  useGSAP(
    () => {
      const section = sectionRef.current;
      const content = contentRef.current;
      const veil = veilRef.current;
      if (!enabled || !section || !content || !veil) {
        return;
      }

      const state = { progress: 0 };
      gsap.to(state, {
        progress: 1,
        ease: 'none',
        onUpdate: () => {
          applyHomeFade(content, veil, state.progress);
        },
        scrollTrigger: {
          trigger: section,
          start: HOME_FADE.start,
          end: HOME_FADE.end,
          scrub: HOME_FADE.scrub,
        },
      });

      return () => {
        applyHomeFade(content, veil, 0);
      };
    },
    { scope: sectionRef, dependencies: [enabled], revertOnUpdate: true },
  );
}
