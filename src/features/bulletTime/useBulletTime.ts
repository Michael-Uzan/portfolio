import { useEffect, useReducer } from 'react';
import { BULLET_TIME } from '@/config/bulletTime.config';
import { introBlock } from '@/content/bulletTime';
import { BULLET_ACTION } from './bulletTime.consts';
import { GROUPS } from './bullets/bulletGroups';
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
      dispatch({ type: BULLET_ACTION.respawn });
    }, BULLET_TIME.respawnDelayMs);

    return () => {
      window.clearTimeout(id);
    };
  }, [cleared]);

  const stop = (id: string) => {
    dispatch({ type: BULLET_ACTION.stop, id });
  };

  return { state, stop };
}
