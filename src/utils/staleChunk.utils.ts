import { PWA_TIMING } from '@/config/pwa.config';
import { STALE_CHUNK_RELOAD_KEY } from '@/consts/pwa.consts';

/**
 * Handles `vite:preloadError` (a lazy chunk is gone after a deploy): reload so the page picks up the new
 * build, but not again within `PWA_TIMING.staleChunkWindowMs` (a chunk that keeps failing must not loop; the
 * second failure reaches the route error boundary). A later deploy in the same tab can reload again.
 */
export function reloadOnceOnStaleChunk(
  event: Event,
  storage: Storage,
  reload: () => void,
  now: number = Date.now(),
): void {
  const last = Number(storage.getItem(STALE_CHUNK_RELOAD_KEY));
  if (last > 0 && now - last < PWA_TIMING.staleChunkWindowMs) {
    return;
  }
  storage.setItem(STALE_CHUNK_RELOAD_KEY, String(now));
  event.preventDefault();
  reload();
}
