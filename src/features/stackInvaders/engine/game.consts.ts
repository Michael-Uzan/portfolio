export const GAME_STATUS = {
  ready: 'ready',
  playing: 'playing',
  paused: 'paused',
  failed: 'failed',
  won: 'won',
} as const;

export const GAME_EVENT = {
  hit: 'hit',
  kill: 'kill',
  shipHit: 'shipHit',
  failed: 'failed',
  won: 'won',
} as const;

/** Positions are stored as % of the arena; 100 = full width/height. */
export const ARENA_FULL_PCT = 100;
