import type { FACING } from './journeyScroll.consts';

export type Facing = (typeof FACING)[keyof typeof FACING];

/** A spot on the route at a given y, with how far along its segment it is. */
export interface RoutePosition {
  x: number;
  y: number;
  segmentIndex: number;
  along: number;
}

/** Rabbit feet position on the route. */
export interface RabbitPose {
  x: number;
  y: number;
  facing: Facing;
  visible: boolean;
  /** 0..1: fades out over the last stretch of the route; 0 when not visible. */
  opacity: number;
}

/** The title's box in scene px, stretched down by the rabbit's height so it hides fully under it. */
export interface TitleBand {
  top: number;
  bottom: number;
  left: number;
  width: number;
}
