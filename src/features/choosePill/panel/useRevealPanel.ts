import { useEffect, type RefObject } from 'react';
import { PANEL_REVEAL } from '@/config/choosePill.config';
import type { Pill } from '../choosePill.types';
import { revealScrollDelta } from './useRevealPanel.utils';

interface UseRevealPanelOptions {
  panelRef: RefObject<HTMLElement | null>;
  /** The picked pill; each new pick reveals the panel again. */
  chosen: Pill | null;
  reducedMotion: boolean;
}

/** After a pick (and its flash), scrolls just enough that the whole panel is on screen. */
export function useRevealPanel({ panelRef, chosen, reducedMotion }: UseRevealPanelOptions): void {
  useEffect(() => {
    if (!chosen) {
      return;
    }
    const timer = window.setTimeout(
      () => {
        const panel = panelRef.current;
        if (!panel) {
          return;
        }
        const top = revealScrollDelta(
          panel.getBoundingClientRect(),
          window.innerHeight,
          PANEL_REVEAL.marginPx,
        );
        if (top > 0) {
          window.scrollBy({ top, behavior: reducedMotion ? 'instant' : 'smooth' });
        }
      },
      reducedMotion ? 0 : PANEL_REVEAL.delayMs,
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, [chosen, panelRef, reducedMotion]);
}
