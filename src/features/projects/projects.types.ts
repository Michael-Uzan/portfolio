import type { FOCUS_ACTION, FOCUS_VIA, MOTION_STATE } from './projects.consts';

export type FocusVia = (typeof FOCUS_VIA)[keyof typeof FOCUS_VIA];

export interface FocusState {
  slug: string | null;
  via: FocusVia | null;
}

export type FocusAction =
  | { type: typeof FOCUS_ACTION.open; slug: string; via: FocusVia }
  | { type: typeof FOCUS_ACTION.close }
  | { type: typeof FOCUS_ACTION.release };

/** What `useProjectFocus` hands to the constellation, its tiles and its card. */
export interface ProjectFocus {
  focusedSlug: string | null;
  open: (slug: string, via: FocusVia) => void;
  /** Closes now. Pass `true` to put keyboard focus back on the tile. */
  close: (restoreFocus?: boolean) => void;
  /** Puts focus on a tile without reopening its card. */
  refocus: (slug: string) => void;
  /** Cancels a pending close (the pointer or focus reached the card). */
  hold: () => void;
  /** Closes after a short grace unless the card was pinned by a click. */
  release: () => void;
}

export type MotionState = (typeof MOTION_STATE)[keyof typeof MOTION_STATE];
