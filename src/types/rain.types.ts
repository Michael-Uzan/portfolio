import type { RAIN_SIDE } from '@/consts/rain.consts';

export type RainSide = (typeof RAIN_SIDE)[keyof typeof RAIN_SIDE];
