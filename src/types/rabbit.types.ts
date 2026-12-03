import type {
  EYEBROW_RABBIT,
  EYEBROW_STATE,
  GUTTER_SIDE,
  HEADING_PLACEMENT,
  RAIN_RABBIT,
  SEAM_KIND,
} from '@/consts/rabbit.consts';

type ValueOf<T> = T[keyof T];

export type SeamKind = ValueOf<typeof SEAM_KIND>;
export type RainRabbitMode = ValueOf<typeof RAIN_RABBIT>;
export type RainRabbitShape = Exclude<RainRabbitMode, typeof RAIN_RABBIT.both>;
export type EyebrowRabbit = ValueOf<typeof EYEBROW_RABBIT>;
export type EyebrowState = ValueOf<typeof EYEBROW_STATE>;
export type HeadingPlacement = ValueOf<typeof HEADING_PLACEMENT>;
export type GutterSide = ValueOf<typeof GUTTER_SIDE>;
