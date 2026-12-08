/** Replaces `navigator.clipboard`; pass `undefined` to mimic an insecure context without one. */
export function stubClipboard(writeText: ((text: string) => Promise<void>) | undefined): void {
  Object.defineProperty(navigator, 'clipboard', {
    value: writeText ? { writeText } : undefined,
    configurable: true,
  });
}
