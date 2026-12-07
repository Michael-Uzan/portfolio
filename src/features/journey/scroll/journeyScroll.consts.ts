/** Rabbit `scaleX`: the lucide rabbit faces right. */
export const FACING = { right: 1, left: -1 } as const;

/** Active index before the rabbit reaches the first station. */
export const NO_STATION = -1;

/** Inline style values the scroll frame writes imperatively. */
export const DOM_STYLE = {
  visibilityHidden: 'hidden',
  visibilityReset: '',
} as const;

export const JOURNEY_SELECTORS = {
  binary: '[data-binary]',
  dash: '[data-dash]',
} as const;
