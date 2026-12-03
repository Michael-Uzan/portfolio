import type { RefObject } from 'react';

export interface HomeFadeOptions {
  sectionRef: RefObject<HTMLElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
  veilRef: RefObject<HTMLDivElement | null>;
  enabled: boolean;
}
