import { useCallback, useEffect, useReducer, useRef } from 'react';
import { CARD } from '@/config/projects.config';
import { CLOSED_FOCUS, FOCUS_ACTION, FOCUS_VIA } from '../projects.consts';
import type { FocusVia, ProjectFocus } from '../projects.types';
import { focusTile, isInsideProjects, isOutsideProjects, nextFocus } from './useProjectFocus.utils';

/**
 * Which project's card is open. With a hovering mouse, hover and focus open it and leaving closes it
 * after a short grace; otherwise (or after a click) it stays until Esc, an outside click or a close.
 */
export function useProjectFocus(hovers: boolean): ProjectFocus {
  const [state, dispatch] = useReducer(nextFocus, CLOSED_FOCUS);
  const timer = useRef<number | undefined>(undefined);
  const refocusing = useRef(false);

  const hold = useCallback(() => {
    window.clearTimeout(timer.current);
  }, []);

  const open = useCallback(
    (slug: string, via: FocusVia) => {
      if (refocusing.current || (via !== FOCUS_VIA.click && !hovers)) {
        return;
      }
      hold();
      dispatch({ type: FOCUS_ACTION.open, slug, via });
    },
    [hovers, hold],
  );

  const release = useCallback(() => {
    hold();
    timer.current = window.setTimeout(() => {
      dispatch({ type: FOCUS_ACTION.release });
    }, CARD.closeDelayMs);
  }, [hold]);

  const refocus = useCallback((slug: string) => {
    // Focusing the tile would reopen the card, so opening is ignored for that one call.
    refocusing.current = true;
    focusTile(slug);
    refocusing.current = false;
  }, []);

  const close = useCallback(
    (restoreFocus = false) => {
      hold();
      dispatch({ type: FOCUS_ACTION.close });
      if (restoreFocus && state.slug) {
        refocus(state.slug);
      }
    },
    [hold, refocus, state.slug],
  );

  useEffect(() => {
    if (!state.slug) {
      return undefined;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        // Only hand focus back when it was on a tile or in the card; a mouse-only visitor keeps theirs.
        close(isInsideProjects(document.activeElement));
      }
    };
    const onClick = (event: MouseEvent) => {
      if (state.via === FOCUS_VIA.click && isOutsideProjects(event.target)) {
        close();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onClick);
    };
  }, [state.slug, state.via, close]);

  useEffect(() => hold, [hold]);

  return { focusedSlug: state.slug, open, close, refocus, hold, release };
}
