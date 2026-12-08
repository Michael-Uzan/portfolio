import { useState, type RefObject } from 'react';
import { ABOUT_MOTION } from '@/config/about.config';
import { useInView } from '@/hooks/useInView';

/** Goes up each time the section leaves the screen. Used as a `key`, so its animations replay on return. */
export function useVisitCount(sectionRef: RefObject<Element | null>): number {
  const inView = useInView(sectionRef, ABOUT_MOTION.leaveRootMargin);
  const [seen, setSeen] = useState({ inView, count: 0 });

  if (inView !== seen.inView) {
    setSeen({ inView, count: inView ? seen.count : seen.count + 1 });
  }

  return seen.count;
}
