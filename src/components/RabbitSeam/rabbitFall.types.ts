import type { RefObject } from 'react';
import type { SeamKind } from '@/types/rabbit.types';

/** Screen-space numbers a pose needs. `landY` = where the landed rabbit's top rests on screen. */
export interface FallViewport {
  width: number;
  height: number;
  landY: number;
}

/** Screen-space position (px, `x` from the centre), rotation (deg) and opacity (0–1). */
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
