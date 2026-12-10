import type {
  FOCUS_ACTION,
  FOCUS_VIA,
  LINE_TONE,
  LOAD_PHASE,
  MAIN_MEDIA,
  SHOT_STEP,
  MOTION_STATE,
} from './projects.consts';
import type { HIGHLIGHT_KIND } from '@/consts/projects.consts';
import type { Project, ProjectHighlight } from '@/types/projects.types';

export type ShotStep = (typeof SHOT_STEP)[keyof typeof SHOT_STEP];

export type MainMedia = (typeof MAIN_MEDIA)[keyof typeof MAIN_MEDIA];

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

/** A project's place in the chronological list: wrapping prev/next and its 1-based number. */
export interface ProjectNeighbours {
  prev: Project;
  next: Project;
  index: number;
  total: number;
}

export type LineTone = (typeof LINE_TONE)[keyof typeof LINE_TONE];

export type LoadPhase = (typeof LOAD_PHASE)[keyof typeof LOAD_PHASE];

export interface LoadIn {
  phase: LoadPhase;
  /** Filled blocks of the load bar. */
  filled: number;
}

/** A highlight tile that holds a screenshot; clicking it shows the picture in the hero. */
export type ProjectShot = Extract<ProjectHighlight, { kind: typeof HIGHLIGHT_KIND.shot }>;
