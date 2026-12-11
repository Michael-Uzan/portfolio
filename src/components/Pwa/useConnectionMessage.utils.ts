import { CONNECTION_STATUS } from '@/consts/pwa.consts';
import type { ConnectionStatus } from '@/types/pwa.types';

/** Offline always shows the drop; coming back shows "reconnected" only after a drop. */
export function nextConnectionStatus(current: ConnectionStatus, online: boolean): ConnectionStatus {
  if (!online) {
    return CONNECTION_STATUS.lost;
  }
  if (current === CONNECTION_STATUS.lost) {
    return CONNECTION_STATUS.reconnected;
  }

  return current;
}
