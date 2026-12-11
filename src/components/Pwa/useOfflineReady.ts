import { useEffect, useState } from 'react';

/** True once a service worker is active, which means the first-visit precache is complete. */
export function useOfflineReady(): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // `serviceWorker` is missing on insecure origins and in some private modes.
    const container = (navigator as Partial<Navigator>).serviceWorker;
    if (!container) {
      return undefined;
    }
    let cancelled = false;
    void container.ready.then(() => {
      if (!cancelled) {
        setReady(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return ready;
}
