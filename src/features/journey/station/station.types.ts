import type { CARD_PLACEMENT, LABEL_SIDE } from './station.consts';

export type CardPlacement = (typeof CARD_PLACEMENT)[keyof typeof CARD_PLACEMENT];
export type LabelSide = (typeof LABEL_SIDE)[keyof typeof LABEL_SIDE];
