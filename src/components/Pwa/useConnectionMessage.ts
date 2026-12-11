import { useEffect, useState } from 'react';
import { PWA_TIMING } from '@/config/pwa.config';
import { CONNECTION_STATUS } from '@/consts/pwa.consts';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import type { ConnectionStatus } from '@/types/pwa.types';
import { nextConnectionStatus } from './useConnectionMessage.utils';

/** Tracks the drop and the return; "reconnected" hides itself after `PWA_TIMING.reconnectedMs`. */
export function useConnectionMessage(): ConnectionStatus {
  const online = useOnlineStatus();
  const [status, setStatus] = useState<ConnectionStatus>(() =>
    nextConnectionStatus(CONNECTION_STATUS.hidden, online),
  );
  const next = nextConnectionStatus(status, online);
  if (next !== status) {
    setStatus(next);
  }

  useEffect(() => {
    if (status !== CONNECTION_STATUS.reconnected) {
      return undefined;
    }
    // Cleared on any status change, so a new drop is never hidden by an old fade.
    const timer = setTimeout(() => {
      setStatus(CONNECTION_STATUS.hidden);
    }, PWA_TIMING.reconnectedMs);

    return () => {
      clearTimeout(timer);
    };
  }, [status]);

  return status;
}
