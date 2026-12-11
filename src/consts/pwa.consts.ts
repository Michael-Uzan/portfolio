export const PWA_APP_NAME = 'Michael Uzan · AI Engineer';
export const PWA_SHORT_NAME = 'Michael Uzan';

/** Text the offline feature shows, in the site's terminal voice. */
export const PWA_TEXT = {
  /** Shown before `badge`; decorative, so it is rendered `aria-hidden`. */
  badgeDot: '●',
  badge: 'cached · works offline',
  install: 'Install',
  lost: '> signal lost. running from local cache.',
  reconnected: '> reconnected.',
  videoOffline: '> video needs a connection.',
} as const;

/** sessionStorage: when a stale lazy chunk last triggered a reload (ms), so it never loops. */
export const STALE_CHUNK_RELOAD_KEY = 'pwa:stale-chunk-reloaded';

/** What the connection message shows: nothing, the drop, or the return (which fades on its own). */
export const CONNECTION_STATUS = {
  hidden: 'hidden',
  lost: 'lost',
  reconnected: 'reconnected',
} as const;

/** The line shown for each visible status. */
export const CONNECTION_MESSAGE_TEXT = {
  [CONNECTION_STATUS.lost]: PWA_TEXT.lost,
  [CONNECTION_STATUS.reconnected]: PWA_TEXT.reconnected,
} as const;
