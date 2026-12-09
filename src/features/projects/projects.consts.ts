import { PROJECT_ERA } from '@/consts/projects.consts';

export const ERA_TAG = {
  [PROJECT_ERA.hand]: '⌨ by hand',
  [PROJECT_ERA.ai]: '✦ with AI',
} as const;

export const HUB_TEXT = {
  label: 'PROJECTS',
  arrow: ' → ',
  legendHand: '■ by hand',
  legendAi: '■ with AI',
} as const;

export const SIGNAL_LOST = 'SIGNAL LOST';

/** `**…**` words show in matrix green. The hover text and the tap text differ in two phrases and the ending. */
export const PROJECTS_INTRO = {
  hover:
    'Five years of things I built: **typed line by line** at first, now **built alongside AI**. Hover a program to load it.',
  touch:
    'Five years of things I built: **typed by hand** at first, now **built with AI**. Tap one to load it.',
} as const;

/** How a card was opened: a mouse over the tile, keyboard focus, or a click/tap (which pins it). */
export const FOCUS_VIA = { hover: 'hover', focus: 'focus', click: 'click' } as const;

export const CLOSED_FOCUS = { slug: null, via: null } as const;

/** Attributes that mark a tile and a card, so outside clicks and focus return can find them. */
export const DATA_ATTR = { tile: 'data-project-tile', card: 'data-project-card' } as const;

export const STATUS_LINE = {
  live: 'Live',
  retired: 'Server retired · screenshots & code remain',
  here: "You're on it",
  local: 'runs on your machine',
} as const;

export const CARD_TEXT = {
  code: 'Code',
  live: 'Live',
  open: 'Open project →',
  close: 'Close',
  demoLogin: 'Demo login:',
  chipAi: '✦ Built with AI',
  chipHand: '⌨ Typed by hand',
} as const;

/** `off`: reduced motion, a still frame. `paused`: the section is off screen. */
export const MOTION_STATE = { off: 'off', running: 'running', paused: 'paused' } as const;

export const MOTION_CLASS = {
  ringSpin: 'projects-ring-spin',
  signalLost: 'projects-signal-lost',
} as const;

export const SPOKE_ATTR = 'data-spoke';

export const FOCUS_ACTION = { open: 'open', close: 'close', release: 'release' } as const;
