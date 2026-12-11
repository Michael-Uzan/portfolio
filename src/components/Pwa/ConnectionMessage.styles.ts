import { CONNECTION_STATUS } from '@/consts/pwa.consts';

export const CONNECTION_MESSAGE_BASE =
  'rounded-md border bg-black/80 px-2 py-1 font-terminal text-base backdrop-blur-sm sm:px-3 sm:py-2 sm:text-lg';

/** Red for the drop, the site's green for the return. */
export const CONNECTION_MESSAGE_TONE = {
  [CONNECTION_STATUS.lost]: 'border-red-400/50 text-red-400',
  [CONNECTION_STATUS.reconnected]: 'border-matrix/40 text-matrix',
} as const;

export const CONNECTION_MESSAGE_SLIDE =
  'transition duration-300 starting:translate-y-4 starting:opacity-0';
