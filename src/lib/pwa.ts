import { registerSW } from 'virtual:pwa-register';

/** Registers the service worker. No update prompt: a new worker waits until every tab is closed. */
export function registerPwa(): void {
  registerSW({ immediate: true });
}
