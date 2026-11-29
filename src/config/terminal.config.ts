/** Timing of the auto-typing terminal on the home section. */
export const TERMINAL = {
  /** Wait before the first character so the page settles first. */
  startDelayMs: 800,
  charDelayMs: 55,
  /** Pause between lines; the movie's slow, deliberate beat. */
  lineDelayMs: 650,
} as const;
