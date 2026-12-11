import { PWA_PROBE } from '@/config/pwa.config';

/** True when the site's own server answers a tiny request that skips every cache. */
export async function probeConnection(): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, PWA_PROBE.timeoutMs);
  try {
    const response = await fetch(`${PWA_PROBE.url}?ping=${Date.now()}`, {
      method: 'HEAD',
      cache: 'no-store',
      signal: controller.signal,
    });

    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
