import { useState, type RefObject } from 'react';
import { EYEBROW_RABBIT_TUNING } from '@/config/rabbit.config';
import { EYEBROW_STATE } from '@/consts/rabbit.consts';
import { useInView } from '@/hooks/useInView';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { EyebrowRabbit, EyebrowState } from '@/types/rabbit.types';

/** `play` on reaching the play zone, back to `hidden` once fully off screen so re-entry replays; `rest` under reduced motion. */
export function useEyebrowState(ref: RefObject<Element | null>, kind: EyebrowRabbit): EyebrowState {
  const reducedMotion = usePrefersReducedMotion();
  const inPlayZone = useInView(ref, EYEBROW_RABBIT_TUNING.playRootMargin[kind]);
  const onScreen = useInView(ref);
  const [played, setPlayed] = useState(false);

  if (inPlayZone && !played) {
    setPlayed(true);
  }
  if (!onScreen && !inPlayZone && played) {
    setPlayed(false);
  }
  if (reducedMotion) {
    return EYEBROW_STATE.rest;
  }
  const state = played ? EYEBROW_STATE.play : EYEBROW_STATE.hidden;

  return state;
}
