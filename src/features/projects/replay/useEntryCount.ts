import { useState } from 'react';

/** Counts how many times `inView` turned on; used as a key so the replay restarts on re-entry. */
export function useEntryCount(inView: boolean): number {
  const [count, setCount] = useState(inView ? 1 : 0);
  const [wasInView, setWasInView] = useState(inView);
  if (inView !== wasInView) {
    setWasInView(inView);
    if (inView) {
      setCount(count + 1);
    }
  }

  return count;
}
