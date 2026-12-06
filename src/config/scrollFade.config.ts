/** Shared scroll-out fade: blur + black veil as a section leaves the top. */
export const SCROLL_FADE = {
  /** Dead zone: nothing fades until the section top is 15% of the viewport above the screen, so a small scroll stays sharp. */
  start: 'top -15%',
  /** Fully black once 80% of the section has left the top, so the next section starts from black. */
  end: '80% top',
  scrub: true,
  maxBlurPx: 8,
} as const;
