import type { CONNECTION_STATUS } from '@/consts/pwa.consts';

export type ConnectionStatus = (typeof CONNECTION_STATUS)[keyof typeof CONNECTION_STATUS];

/** What `useInstallPrompt` gives the footer button. */
export interface InstallPrompt {
  canInstall: boolean;
  install: () => void;
}

/** The browser's install prompt event (Chromium only; not in lib.dom). */
export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
