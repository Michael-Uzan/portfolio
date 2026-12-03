import type { RefObject } from 'react';

export interface ScrollFadeConfig {
  start: string;
  end: string;
  scrub: boolean;
  maxBlurPx: number;
}

export interface ScrollFadeOptions {
  sectionRef: RefObject<HTMLElement | null>;
  /** Every layer that blurs and fades; a section with its own z-layers passes each one. */
  contentRefs: readonly RefObject<HTMLElement | null>[];
  veilRef: RefObject<HTMLDivElement | null>;
  enabled: boolean;
  config: ScrollFadeConfig;
}
