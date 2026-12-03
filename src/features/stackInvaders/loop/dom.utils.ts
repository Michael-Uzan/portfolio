import type { GameState, Point } from '../engine/game.types';
import { ARENA_ATTR, BUG_ATTR } from './dom.consts';

function placeAt(el: HTMLElement, point: Point): void {
  el.style.left = `${point.x}%`;
  el.style.top = `${point.y}%`;
}

/** Per-frame DOM write; no React render. */
export function writeFrame(
  state: GameState,
  bugEls: ReadonlyMap<string, HTMLElement>,
  laserEls: readonly (HTMLElement | null)[],
): void {
  for (const bug of state.bugs) {
    const el = bugEls.get(bug.id);
    if (el) {
      placeAt(el, bug);
      el.toggleAttribute(BUG_ATTR.dead, !bug.alive);
    }
  }
  laserEls.forEach((el, index) => {
    if (!el) {
      return;
    }
    const laser = state.lasers[index];
    el.hidden = !laser;
    if (laser) {
      placeAt(el, laser);
      el.style.transform = `translate(-50%, -50%) rotate(${laser.angleDeg}deg)`;
    }
  });
}

export function setPips(el: HTMLElement, hp: number): void {
  el.querySelectorAll(`[${BUG_ATTR.pip}]`).forEach((pip, index) => {
    pip.toggleAttribute(BUG_ATTR.off, index >= hp);
  });
}

/** Sets a data attribute for `ms`, restarting it if it is already on (so CSS animations replay). */
export function flash(
  el: HTMLElement,
  attr: typeof BUG_ATTR.hit | typeof ARENA_ATTR.shake,
  ms: number,
): void {
  el.removeAttribute(attr);
  // Reading layout forces a reflow so the animation restarts.
  el.getBoundingClientRect();
  el.setAttribute(attr, '');
  window.setTimeout(() => {
    el.removeAttribute(attr);
  }, ms);
}
