import type { MOTION_STATE } from './about.consts';

export interface TextSegment {
  text: string;
  highlight: boolean;
}

export type MotionState = (typeof MOTION_STATE)[keyof typeof MOTION_STATE];
