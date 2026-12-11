/** `1010…` with `count` digits. */
export function binaryDigits(count: number): string {
  return '10'.repeat(Math.ceil(count / 2)).slice(0, count);
}
