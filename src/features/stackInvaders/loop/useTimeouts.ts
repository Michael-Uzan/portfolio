import { useEffect, useRef } from 'react';

interface Timeouts {
  later: (fn: () => void, ms: number) => void;
  clearAll: () => void;
}

/** setTimeout that is cleared on unmount, or on demand (restart). */
export function useTimeouts(): Timeouts {
  const timers = useRef(new Set<number>());

  function later(fn: () => void, ms: number): void {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
  }

  function clearAll(): void {
    timers.current.forEach((id) => {
      window.clearTimeout(id);
    });
    timers.current.clear();
  }

  useEffect(() => {
    const pending = timers.current;

    return () => {
      pending.forEach((id) => {
        window.clearTimeout(id);
      });
    };
  }, []);

  return { later, clearAll };
}
