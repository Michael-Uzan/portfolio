import type { RefObject } from 'react';

export function collectElements(refs: readonly RefObject<HTMLElement | null>[]): HTMLElement[] {
  return refs.map((ref) => ref.current).filter((element) => element !== null);
}

/**
 * At rest the filter is removed, not set to blur(0): any filter makes the content a backdrop root,
 * which would stop a terminal's backdrop blur from seeing the rain behind it.
 */
export function applyScrollFade(
  contents: readonly HTMLElement[],
  veil: HTMLElement,
  progress: number,
  maxBlurPx: number,
): void {
  const blurPx = progress * maxBlurPx;
  for (const content of contents) {
    content.style.opacity = String(1 - progress);
    content.style.filter = progress > 0 ? `blur(${blurPx}px)` : '';
  }
  veil.style.opacity = String(progress);
}
