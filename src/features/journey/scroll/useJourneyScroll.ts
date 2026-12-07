import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCallback } from 'react';
import { HANDOFF } from '@/config/handoff.config';
import { stationScrollTop } from './journeyScroll.utils';
import type { JourneyScrollOptions } from './journeyStage.types';
import {
  applyFrame,
  collectStage,
  createFrame,
  remeasureTitle,
  restoreTitle,
  setSeamRabbitHidden,
} from './journeyStage.utils';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Scroll → y on the route (`progress × scene height`), so the rabbit stays on the hand-off line.
 * Returns scrollToStation(index); the index one past the last station scrolls to the route's end.
 */
export function useJourneyScroll({
  sceneRef,
  rabbitRef,
  titleLettersRef,
  route,
  enabled,
  onActiveChange,
  onExitReachedChange,
}: JourneyScrollOptions): (index: number) => void {
  useGSAP(
    () => {
      const scene = sceneRef.current;
      const rabbit = rabbitRef.current;
      if (!enabled || !scene || !rabbit) {
        return;
      }
      const stage = collectStage(scene, rabbit, titleLettersRef.current);
      const frame = createFrame(route);
      const callbacks = { onActiveChange, onExitReachedChange };

      const update = (self: ScrollTrigger) => {
        applyFrame(stage, route, self.progress * scene.offsetHeight, frame, callbacks);
      };
      const refresh = (self: ScrollTrigger) => {
        remeasureTitle(stage);
        update(self);
      };

      ScrollTrigger.create({
        trigger: scene,
        start: `top ${HANDOFF.line}`,
        end: `bottom ${HANDOFF.line}`,
        onUpdate: update,
        onRefresh: refresh,
      });

      return () => {
        setSeamRabbitHidden(stage.seamRabbit, false);
        restoreTitle(stage);
      };
    },
    {
      scope: sceneRef,
      dependencies: [route, enabled, onActiveChange, onExitReachedChange],
      revertOnUpdate: true,
    },
  );

  return useCallback(
    (index: number) => {
      const scene = sceneRef.current;
      const point = index === route.points.length ? route.end : route.points[index];
      if (!scene || !point) {
        return;
      }
      const sceneTop = scene.getBoundingClientRect().top + window.scrollY;
      const top = stationScrollTop(sceneTop, point, window.innerHeight);
      window.scrollTo({ top, behavior: 'smooth' });
    },
    [route, sceneRef],
  );
}
