import type { RefObject } from 'react';
import type { SeamKind } from '@/types/rabbit.types';

/** What a pose needs: screen width (caps the sway) and the seam's height (the rabbit stays inside it). */
export interface FallSpace {
  width: number;
  seamHeight: number;
}

/** Position inside the seam (px, `x` from the centre, `y` from the top), rotation (deg) and opacity (0–1). */
export interface FallPose {
  x: number;
  y: number;
  rotation: number;
  opacity: number;
}

export interface RabbitFallOptions {
  seamRef: RefObject<HTMLDivElement | null>;
  rabbitRef: RefObject<HTMLDivElement | null>;
  trailRef: RefObject<HTMLDivElement | null>;
  kind: SeamKind;
  enabled: boolean;
}
