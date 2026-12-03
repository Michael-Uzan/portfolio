import type { RefObject } from 'react';

export interface BulletRevealOptions {
  sectionRef: RefObject<HTMLElement | null>;
  fieldRef: RefObject<HTMLDivElement | null>;
  headingRef: RefObject<HTMLDivElement | null>;
  enabled: boolean;
}
