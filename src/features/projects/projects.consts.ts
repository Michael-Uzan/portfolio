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
  open: 'More details →',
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

/** History state the card's "More details" link sets, so the page's back link can return to the same scroll spot. */
export const FROM_HOME_STATE = { fromHome: true } as const;

/** The hero's media frame; a screenshot tile scrolls back to it. */
export const HERO_MEDIA_ID = 'hero-media';

export const PAGE_TEXT = {
  back: '← Back to projects',
  program: 'program',
  prev: '‹',
  next: '›',
  prevLabel: 'Previous program:',
  nextLabel: 'Next program:',
  eyebrow: '// program loaded',
  viewCode: 'View code',
  live: 'Live',
  team: 'Team',
  highlights: 'Highlights',
  stack: 'Stack',
  more: 'More programs',
  prevCard: '‹ PREVIOUS PROGRAM',
  nextCard: 'NEXT PROGRAM ›',
  screenshots: 'Screenshots',
  openShot: 'Open screenshot',
  replay: 'demo run',
  video: 'demo video',
  fullSize: 'Open full size',
  prevShot: 'Previous photo',
  nextShot: 'Next photo',
} as const;

/** Which way the hero arrows move through its media. */
export const SHOT_STEP = { prev: -1, next: 1 } as const;

/** What the hero shows before any screenshot is picked. */
export const MAIN_MEDIA = { video: 'video', replay: 'replay', image: 'image' } as const;

/** The button that brings the hero back to its main media after a screenshot. */
export const BACK_TO_MAIN_TEXT = {
  video: '▶ Back to the video',
  replay: '▶ Back to the demo run',
} as const;

export const ERA_PANEL_TEXT = {
  ai: { mark: '✦', eyebrow: '✦ // BUILT WITH AI', title: 'HOW AI HELPED' },
  hand: { eyebrow: '// BUILT BEFORE AI', title: 'WHAT IT TAUGHT ME' },
  taughtTitle: 'WHAT IT TAUGHT ME',
} as const;

/** How a replay line reads: the typed command, a check that passed, or plain output. */
export const LINE_TONE = { command: 'command', ok: 'ok', output: 'output' } as const;

export const REPLAY_MARK = { command: '$', ok: '✔' } as const;

export const LOAD_PHASE = { loading: 'loading', decoding: 'decoding', done: 'done' } as const;

/** Reduced motion: the load-in is over before it starts. */
export const LOAD_DONE = { phase: LOAD_PHASE.done, filled: 0 } as const;

export const LOAD_TEXT = { prefix: 'LOADING', suffix: '.exe', full: '▮', empty: '▯' } as const;
