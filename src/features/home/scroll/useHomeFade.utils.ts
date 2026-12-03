import { HOME_FADE } from '../home.config';

/**
 * At rest the filter is removed, not set to blur(0): any filter makes the content a backdrop root,
 * which would stop the terminal's backdrop blur from seeing the rain behind it.
 */
export function applyHomeFade(content: HTMLElement, veil: HTMLElement, progress: number): void {
  const blurPx = progress * HOME_FADE.maxBlurPx;
  content.style.opacity = String(1 - progress);
  content.style.filter = progress > 0 ? `blur(${blurPx}px)` : '';
  veil.style.opacity = String(progress);
}
