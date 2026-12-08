import type { MOTION_STATE } from './about.consts';

export type MotionState = (typeof MOTION_STATE)[keyof typeof MOTION_STATE];
