import { useEffect, useState, useSyncExternalStore } from 'react';
import { PWA_PROBE } from '@/config/pwa.config';
import { probeConnection } from '@/utils/connection.utils';

function subscribe(onChange: () => void): () => void {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);

  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}

/**
 * Online means the browser says so AND the site answers. The browser flag alone misses Wi-Fi without
 * internet and pages reloaded under DevTools' Offline. While unreachable it checks again on a timer and
 * whenever the browser reports `online`. Assumes online on the server render.
 */
export function useOnlineStatus(): boolean {
  const browserOnline = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
  const [reachable, setReachable] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let retry: ReturnType<typeof setTimeout> | undefined;
    const check = () => {
      clearTimeout(retry);
      void probeConnection().then((ok) => {
        if (cancelled) {
          return;
        }
        setReachable(ok);
        if (!ok) {
          retry = setTimeout(check, PWA_PROBE.retryMs);
        }
      });
    };
    check();
    window.addEventListener('online', check);

    return () => {
      cancelled = true;
      clearTimeout(retry);
      window.removeEventListener('online', check);
    };
  }, []);

  return browserOnline && reachable;
}
