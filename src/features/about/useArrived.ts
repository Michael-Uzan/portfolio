import { useState, type RefObject } from 'react';
import { ABOUT_MOTION } from '@/config/about.config';
import { useInView } from '@/hooks/useInView';

/** True from the first time the element is on screen after the rain curtain has cleared (`settled`). */
export function useArrived(ref: RefObject<Element | null>, settled: boolean): boolean {
  const inView = useInView(ref, ABOUT_MOTION.arriveRootMargin);
  const [arrived, setArrived] = useState(false);

  if (inView && settled && !arrived) {
    setArrived(true);
  }

  return arrived;
}
