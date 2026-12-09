import { useEffect, useState } from 'react';
import { COUNT_UP } from '@/config/countUp.config';
import { decimalsOf } from './countUp.utils';

/**
 * While `play` is on, counts from 0 to `target` in steps of its last digit (1 for `28`, 0.01 for
 * `0.11`). Returns `target` at rest.
 */
export function useCountUp(target: number, play: boolean): number {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (!play) {
      return;
    }
    const scale = 10 ** decimalsOf(target);
    const steps = Math.round(target * scale);
    let step = 0;
    const intervalId = window.setInterval(() => {
      step += 1;
      setCount(step >= steps ? null : step / scale);
      if (step >= steps) {
        window.clearInterval(intervalId);
      }
    }, COUNT_UP.stepMs);

    return () => {
      window.clearInterval(intervalId);
      setCount(null);
    };
  }, [target, play]);

  return count ?? target;
}
