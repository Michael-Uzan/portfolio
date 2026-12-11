import { useEffect, useState } from 'react';
import { LOAD_DONE, LOAD_PHASE } from '../projects.consts';
import type { LoadIn } from '../projects.types';
import { loadInAt, loadTickMs } from './loadIn.utils';

/** Steps the page load-in from mount. Off (reduced motion): done at once. */
export function useLoadIn(enabled: boolean): LoadIn {
  const [ticks, setTicks] = useState(0);
  const loadIn = loadInAt(ticks);
  const running = enabled && loadIn.phase !== LOAD_PHASE.done;

  useEffect(() => {
    if (!running) {
      return undefined;
    }
    const intervalId = window.setInterval(() => {
      setTicks((count) => count + 1);
    }, loadTickMs());

    return () => {
      window.clearInterval(intervalId);
    };
  }, [running]);

  return enabled ? loadIn : LOAD_DONE;
}
