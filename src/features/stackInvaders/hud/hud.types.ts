import type { HULL_LEVEL } from './hud.consts';

export type HullLevel = (typeof HULL_LEVEL)[keyof typeof HULL_LEVEL];
