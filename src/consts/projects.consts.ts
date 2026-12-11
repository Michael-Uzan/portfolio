export const PROJECT_ERA = { hand: 'hand', ai: 'ai' } as const;
export const PROJECT_STATUS = {
  live: 'live',
  retired: 'retired',
  here: 'here',
  local: 'local',
} as const;
export const PROJECT_TEAM = { solo: 'solo', team: 'team' } as const;
export const HIGHLIGHT_KIND = { stat: 'stat', shot: 'shot' } as const;
export const PROJECT_TILE_SIZE = { big: 'big', normal: 'normal' } as const;
export const ERA_PANEL_KIND = { ai: 'ai', hand: 'hand' } as const;
/** The kinds of technical block a project page can show under its story. */
export const DETAIL_KIND = {
  list: 'list',
  table: 'table',
  code: 'code',
  facts: 'facts',
  image: 'image',
} as const;

/** Phone: tall strip and bottom-sheet cards. Desktop (tablet up): wide strip and side cards. */
export const CONSTELLATION_LAYOUT = { phone: 'phone', desktop: 'desktop' } as const;

export const CARD_SIDE = { left: 'left', right: 'right' } as const;
