import { CLOSED_FOCUS, DATA_ATTR, FOCUS_ACTION, FOCUS_VIA } from '../projects.consts';
import type { FocusAction, FocusState } from '../projects.types';

export function nextFocus(state: FocusState, action: FocusAction): FocusState {
  if (action.type === FOCUS_ACTION.open) {
    return { slug: action.slug, via: action.via };
  }
  if (action.type === FOCUS_ACTION.release && state.via === FOCUS_VIA.click) {
    return state;
  }

  return CLOSED_FOCUS;
}

/** Top of a card centred on a tile, kept inside the strip. */
export function cardTop(tileCenterY: number, cardHeight: number, stripHeight: number): number {
  const centred = tileCenterY - cardHeight / 2;

  return Math.max(0, Math.min(centred, stripHeight - cardHeight));
}

/** Moves keyboard focus back to a project's tile. */
export function focusTile(slug: string): void {
  document.querySelector<HTMLElement>(`[${DATA_ATTR.tile}="${slug}"]`)?.focus();
}

/** True when the element is a tile, a card, or inside one. */
export function isInsideProjects(target: EventTarget | null): boolean {
  return (
    target instanceof Element && target.closest(`[${DATA_ATTR.tile}],[${DATA_ATTR.card}]`) !== null
  );
}

/** True when a click landed on an element that is neither a tile nor a card. */
export function isOutsideProjects(target: EventTarget | null): boolean {
  return target instanceof Element && !isInsideProjects(target);
}
