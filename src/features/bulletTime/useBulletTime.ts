import { useEffect, useReducer } from 'react';
import { BULLET_TIME } from '@/config/bulletTime.config';
import { introBlock } from '@/content/bulletTime';
import { GROUPS } from './bulletGroups';
import { bulletTimeReducer, createInitialState, isCleared } from './bulletTime.utils';

/** Terminal queue + stopped bullets. Lives as long as the section, so scrolling away keeps it; a refresh resets it. */
export function useBulletTime() {
  const [state, dispatch] = useReducer(bulletTimeReducer, introBlock, createInitialState);
  const cleared = isCleared(state, GROUPS.length);

  useEffect(() => {
    if (!cleared) {
      return undefined;
    }
    const id = window.setTimeout(() => {
      dispatch({ type: 'respawn' });
    }, BULLET_TIME.respawnDelayMs);

    return () => {
      window.clearTimeout(id);
    };
  }, [cleared]);

  const stop = (id: string) => {
    dispatch({ type: 'stop', id });
  };

  return { state, stop };
}
