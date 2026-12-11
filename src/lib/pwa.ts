import { registerSW } from 'virtual:pwa-register';
import { whenPageIdle } from '@/utils/idle.utils';

/**
 * Registers the service worker once the page is idle (its ~3 MB precache must not compete with the first
 * load). No update prompt: a new worker waits until every tab is closed.
 */
export function registerPwa(): void {
  whenPageIdle(() => {
    registerSW({ immediate: true });
  });
}
