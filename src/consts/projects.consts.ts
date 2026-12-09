import placeholderImage from '@/assets/projects/placeholder.webp';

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

/** Stand-in for media the owner has not supplied yet; a CI test fails while any project still uses it. */
export const PLACEHOLDER_IMAGE = placeholderImage;
/** Prefix on every drafted line the owner must rewrite before release. */
export const PLACEHOLDER_MARK = 'PLACEHOLDER';

/** Phone: tall strip and bottom-sheet cards. Desktop (tablet up): wide strip and side cards. */
export const CONSTELLATION_LAYOUT = { phone: 'phone', desktop: 'desktop' } as const;

export const CARD_SIDE = { left: 'left', right: 'right' } as const;
