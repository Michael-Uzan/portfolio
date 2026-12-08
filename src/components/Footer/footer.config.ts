/** Footer timings. */
export const FOOTER = {
  /** How long `> copied` stays after a copy. */
  copiedMs: 2000,
  /** Sign-off typing; same shape as `TERMINAL`. */
  signOff: { startDelayMs: 300, charDelayMs: 30, lineDelayMs: 0 },
  /** Rabbit logo hop before scrolling to the top. */
  hop: { y: -18, durationS: 0.18, ease: 'power1.out' },
} as const;
