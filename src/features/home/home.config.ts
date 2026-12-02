/** Portrait display size in CSS px; the image keeps these as width/height to avoid layout shift. */
export const PORTRAIT = {
  sizePx: 176,
  /** `sizes` hint: the image is at most 176px on phones (it grows with height) and on desktop. */
  sizesAttr: '176px',
} as const;

/** Home fades, blurs and goes black as it scrolls away. */
export const HOME_FADE = {
  start: 'top top',
  /** Fully black once this much of Home has left the top, so Neo's decode starts from black. */
  end: '80% top',
  scrub: true,
  maxBlurPx: 8,
} as const;

/** Rabbit click → scroll to the next section. Slower than native smooth scroll so the fade can play. */
export const RABBIT_SCROLL = {
  durationS: 1.6,
  ease: 'power2.inOut',
} as const;

/**
 * Mobile hero sizes grow with screen height: `min` up to `fromHeightPx`, `max` from `toHeightPx`, linear between.
 * `maxVw` caps a size by width so text never outgrows narrow, tall phones. Desktop uses fixed `md:` sizes.
 */
export const HOME_FLUID = {
  fromHeightPx: 680,
  toHeightPx: 900,
  sizes: {
    title: { min: 36, max: 64, maxVw: 19 },
    headline: { min: 18, max: 24, maxVw: 7.5 },
    photo: { min: 112, max: 176 },
    link: { min: 44, max: 56 },
    gap: { min: 16, max: 32 },
    terminal: { min: 20, max: 24 },
  },
} as const;
