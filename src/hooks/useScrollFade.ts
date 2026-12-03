import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { applyScrollFade, collectElements } from './useScrollFade.utils';
import type { ScrollFadeOptions } from './useScrollFade.types';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Scrubs a section into black as it scrolls away: content fades and blurs while a black veil covers it. */
export function useScrollFade({
  sectionRef,
  contentRefs,
  veilRef,
  enabled,
  config,
}: ScrollFadeOptions): void {
  useGSAP(
    () => {
      const section = sectionRef.current;
      const contents = collectElements(contentRefs);
      const veil = veilRef.current;
      if (!enabled || !section || contents.length === 0 || !veil) {
        return;
      }

      const state = { progress: 0 };
      gsap.to(state, {
        progress: 1,
        ease: 'none',
        onUpdate: () => {
          applyScrollFade(contents, veil, state.progress, config.maxBlurPx);
        },
        scrollTrigger: {
          trigger: section,
          start: config.start,
          end: config.end,
          scrub: config.scrub,
        },
      });

      return () => {
        applyScrollFade(contents, veil, 0, config.maxBlurPx);
      };
    },
    { scope: sectionRef, dependencies: [enabled, config], revertOnUpdate: true },
  );
}
