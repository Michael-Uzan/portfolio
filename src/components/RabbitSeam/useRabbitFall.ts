import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FALL_TRAIL, SEAM } from '@/config/rabbit.config';
import { SEAM_KIND } from '@/consts/rabbit.consts';
import type { RabbitFallOptions } from './rabbitFall.types';
import { applyFall, rerollTrail } from './rabbitFall.utils';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Scrubs the rabbit and its trail through the seam; trail glyphs re-roll only while it's on screen. */
export function useRabbitFall({
  seamRef,
  rabbitRef,
  trailRef,
  kind,
  enabled,
}: RabbitFallOptions): void {
  useGSAP(
    () => {
      const seam = seamRef.current;
      const rabbit = rabbitRef.current;
      const trailBox = trailRef.current;
      if (!enabled || !seam || !rabbit || !trailBox) {
        return;
      }
      const trail = Array.from(trailBox.querySelectorAll('span'));
      const end = kind === SEAM_KIND.land ? SEAM.endLand : SEAM.end;
      let rerollId = 0;

      const update = (self: ScrollTrigger) => {
        applyFall(seam, rabbit, trail, self.progress, kind);
      };
      const toggleReroll = (self: ScrollTrigger) => {
        window.clearInterval(rerollId);
        if (self.isActive) {
          rerollId = window.setInterval(() => {
            rerollTrail(trail, Math.random);
          }, FALL_TRAIL.rerollMs);
        }
      };

      ScrollTrigger.create({
        trigger: seam,
        start: SEAM.start,
        end,
        onUpdate: update,
        onRefresh: update,
        onToggle: toggleReroll,
      });

      return () => {
        window.clearInterval(rerollId);
      };
    },
    { scope: seamRef, dependencies: [enabled, kind], revertOnUpdate: true },
  );
}
