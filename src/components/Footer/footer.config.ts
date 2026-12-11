/** Footer timings. */
export const FOOTER = {
  /** Sign-off typing; same shape as `TERMINAL`. */
  signOff: { startDelayMs: 300, charDelayMs: 30, lineDelayMs: 0 },
  /** Quote decode speed, and the spoon bend it does on hover or tap. */
  quote: {
    stepMs: 35,
    bend: { depthPx: 12, tiltDeg: 20 },
    bendIn: { duration: 0.35, ease: 'power2.out' },
    snapBack: { duration: 0.9, ease: 'elastic.out(1, 0.35)' },
  },
  /** Rabbit logo hop before scrolling to the top. */
  hop: { y: -18, durationS: 0.18, ease: 'power1.out' },
} as const;
