import { COUNT_UP } from '@/config/countUp.config';
import { useSteps } from '@/hooks/useSteps';
import { decimalsOf } from './countUp.utils';

/**
 * While `play` is on, counts from 0 to `target` in steps of its last digit (1 for `28`, 0.01 for
 * `0.11`). Returns `target` at rest.
 */
export function useCountUp(target: number, play: boolean): number {
  const scale = 10 ** decimalsOf(target);
  const step = useSteps(Math.round(target * scale), COUNT_UP.stepMs, play, {
    resetOnStop: true,
    restartKey: target,
  });

  return step === null ? target : step / scale;
}
