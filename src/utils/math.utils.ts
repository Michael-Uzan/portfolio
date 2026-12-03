/** Rounds to a fixed number of decimal places. */
export function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;

  return Math.round(value * factor) / factor;
}

/** Limits value to [min, max]. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Quadratic ease-in-out over [0, 1]. */
export function easeInOutQuad(t: number): number {
  if (t < 0.5) {
    return 2 * t * t;
  }

  return 1 - (-2 * t + 2) ** 2 / 2;
}
