/** Small green caps label above each footer column (FOLLOW THE RABBIT, EMAIL, LINKEDIN). */
export const FOOTER_LABEL_CLASS = 'font-terminal text-lg tracking-widest text-matrix uppercase';

/** Matrix focus ring shared by footer links and buttons. */
export const FOOTER_FOCUS_CLASS =
  'rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-matrix';

/** A section link in the footer nav (big display caps). */
export const FOOTER_NAV_LINK_CLASS =
  'block py-3 font-display text-2xl tracking-wide text-white uppercase transition-colors hover:text-matrix md:py-0 md:text-3xl';

/**
 * The quote under the headline. It is a button only to be bendable, so it looks like plain text.
 * Sized so each row of two sentences fits one line, including the narrow columns at `lg`.
 * `lg:mb-auto` keeps it up under the headline while the social icons stay at the bottom.
 */
export const FOOTER_QUOTE_CLASS =
  'block h-auto w-full cursor-default text-left font-terminal text-base leading-snug font-normal whitespace-normal text-white hover:bg-transparent hover:text-white dark:hover:bg-transparent sm:text-lg sm:leading-snug lg:mb-auto lg:text-[0.9375rem] lg:leading-snug xl:text-lg xl:leading-snug';
