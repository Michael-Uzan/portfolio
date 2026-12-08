/** The two pills; the red one sits in the left hand. */
export const PILL = { red: 'red', blue: 'blue' } as const;

/** Email drafts the red pill can open. */
export const MAIL_PRESET = { role: 'role', referral: 'referral', connect: 'connect' } as const;

/** How a share attempt ended. `cancelled` = the visitor closed the share sheet: show nothing. */
export const SHARE_RESULT = {
  shared: 'shared',
  copied: 'copied',
  cancelled: 'cancelled',
  failed: 'failed',
} as const;

/** Status lines a panel can print, keys of `choosePill.status`. */
export const PILL_STATUS = {
  emailCopied: 'emailCopied',
  linkCopied: 'linkCopied',
  messageCopied: 'messageCopied',
  shared: 'shared',
  draftOpened: 'draftOpened',
  failed: 'failed',
} as const;

export const PILL_PANEL_ID = 'choose-pill-panel';
