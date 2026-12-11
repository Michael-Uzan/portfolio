import { gsap, useGSAP } from '@/lib/gsap';
import '@/lib/scrollTrigger';
import { BULLET_REVEAL } from '@/config/bulletTime.config';
import type { BulletRevealOptions } from './useBulletReveal.types';

/** Fades the bullet field and heading in as Neo decodes, fully shown once the section reaches the top; hidden bullets can't be clicked. */
export function useBulletReveal({
  sectionRef,
  fieldRef,
  headingRef,
  enabled,
}: BulletRevealOptions): void {
  useGSAP(
    () => {
      const section = sectionRef.current;
      const field = fieldRef.current;
      const heading = headingRef.current;
      if (!enabled || !section || !field || !heading) {
        return;
      }

      gsap.fromTo(
        [field, heading],
        { autoAlpha: 0 },
        {
          autoAlpha: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: BULLET_REVEAL.start,
            end: BULLET_REVEAL.end,
            scrub: BULLET_REVEAL.scrub,
          },
        },
      );
    },
    { scope: sectionRef, dependencies: [enabled], revertOnUpdate: true },
  );
}
