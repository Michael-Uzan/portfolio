/** Digits after the decimal point: `0.11` → 2, `28` → 0. */
export function decimalsOf(value: number): number {
  const [, fraction = ''] = String(value).split('.');

  return fraction.length;
}

export function formatCount(value: number, decimals: number): string {
  return value.toFixed(decimals);
}
