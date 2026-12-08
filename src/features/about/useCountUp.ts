import { useEffect, useState } from 'react';
import { ABOUT_MOTION } from '@/config/about.config';

/** While `play` is on, counts from 0 to `target`. Returns `target` at rest. */
export function useCountUp(target: number, play: boolean): number {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (!play) {
      return;
    }
    let value = 0;
    const intervalId = window.setInterval(() => {
      value += 1;
      setCount(value >= target ? null : value);
      if (value >= target) {
        window.clearInterval(intervalId);
      }
    }, ABOUT_MOTION.countStepMs);

    return () => {
      window.clearInterval(intervalId);
      setCount(null);
    };
  }, [target, play]);

  return count ?? target;
}
