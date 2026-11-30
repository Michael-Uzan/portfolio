import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { NEO_DECODE } from '@/config/bulletTime.config';
import type { BulletRevealOptions } from './useBulletReveal.types';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Fades the bullet field in as Neo decodes, fully shown once the section reaches the top; hidden bullets can't be clicked. */
export function useBulletReveal({ sectionRef, fieldRef, enabled }: BulletRevealOptions): void {
  useGSAP(
    () => {
      const section = sectionRef.current;
      const field = fieldRef.current;
      if (!enabled || !section || !field) {
        return;
      }

      gsap.fromTo(
        field,
        { autoAlpha: 0 },
        {
          autoAlpha: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: NEO_DECODE.bulletsStart,
            end: NEO_DECODE.bulletsEnd,
            scrub: NEO_DECODE.scrub,
          },
        },
      );
    },
    { scope: sectionRef, dependencies: [enabled], revertOnUpdate: true },
  );
}
