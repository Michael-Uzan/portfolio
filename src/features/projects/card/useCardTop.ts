import { useLayoutEffect, type RefObject } from 'react';
import { cardTop } from './useProjectFocus.utils';

/** Positions a card of unknown height beside its tile without leaving the strip (sets `style.top` directly). */
export function useCardTop(
  ref: RefObject<HTMLElement | null>,
  tileCenterY: number,
  stripHeight: number,
): void {
  useLayoutEffect(() => {
    const card = ref.current;
    if (card) {
      card.style.top = `${cardTop(tileCenterY, card.offsetHeight, stripHeight)}px`;
    }
  }, [ref, tileCenterY, stripHeight]);
}
