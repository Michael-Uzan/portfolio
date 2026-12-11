/** A detail block's frame: the same matrix glass as the rest of the page. */
export const DETAIL_PANEL = 'mt-3 rounded-xl border border-matrix/25 bg-white/[0.03]';

/** Scroll boxes (code, tables) are focusable, so keyboard users can scroll them; this is their ring. */
export const DETAIL_SCROLL =
  'overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-matrix focus-visible:ring-offset-2 focus-visible:ring-offset-black';

/** Optional line under a block's title. */
export const DETAIL_INTRO = 'mt-2 leading-relaxed text-white/80';

/** The `▸` marker in front of list items. */
export const DETAIL_MARKER = 'text-matrix';

/** Wide blocks take both columns on desktop. */
export const DETAIL_WIDE = 'md:col-span-2';

/** A linked picture: the frame lights up on hover and keyboard focus. */
export const DETAIL_LINK =
  'block overflow-hidden outline-none hover:border-matrix focus-visible:ring-2 focus-visible:ring-matrix focus-visible:ring-offset-2 focus-visible:ring-offset-black';
