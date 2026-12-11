import type { PanelBox } from '../choosePill.types';

/**
 * Px to scroll down so the whole panel is on screen: just enough to show its bottom, or, when it is
 * taller than the screen, enough to put its top near the top. Never scrolls up.
 */
export function revealScrollDelta(box: PanelBox, viewportHeight: number, marginPx: number): number {
  const toShowBottom = box.bottom - viewportHeight + marginPx;
  const toShowTop = box.top - marginPx;

  return Math.max(0, Math.min(toShowBottom, toShowTop));
}
