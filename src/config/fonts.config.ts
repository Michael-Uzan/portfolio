/**
 * Inlined fonts (see vite.config.ts) the first render waits for. A `data:` font still decodes
 * asynchronously: rendering earlier paints the hero without its title, which fails Lighthouse's LCP.
 */
export const FIRST_PAINT_FONTS = ['Bebas Neue', 'VT323'] as const;
