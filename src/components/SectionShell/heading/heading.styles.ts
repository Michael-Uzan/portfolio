/**
 * Clip of each half of a split title. The extra room above, below and on the outer side keeps the glow;
 * the cut sits at the middle of the title, where the section's rain changes colour.
 */
export const TITLE_HALF_CLIP = {
  left: 'inset(-1em 50% -1em -1em)',
  right: 'inset(-1em -1em -1em 50%)',
} as const;

/** Glow of a split title, like the green title's. */
export const SPLIT_GLOW_PX = 10;
