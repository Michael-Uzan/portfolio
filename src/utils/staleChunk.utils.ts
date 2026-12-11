import { STALE_CHUNK_RELOAD_KEY } from '@/consts/pwa.consts';

/**
 * Handles `vite:preloadError` (a lazy chunk is gone after a deploy): reload once per session so the page
 * picks up the new build. A second failure is left alone and reaches the route error boundary.
 */
export function reloadOnceOnStaleChunk(event: Event, storage: Storage, reload: () => void): void {
  if (storage.getItem(STALE_CHUNK_RELOAD_KEY) !== null) {
    return;
  }
  storage.setItem(STALE_CHUNK_RELOAD_KEY, '1');
  event.preventDefault();
  reload();
}
