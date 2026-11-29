/** Portrait display size in CSS px; the image keeps these as width/height to avoid layout shift. */
export const PORTRAIT = {
  sizePx: 176,
  /** `sizes` hint matching the `size-40 md:size-44` classes on the image. */
  sizesAttr: '(min-width: 768px) 176px, 160px',
} as const;
