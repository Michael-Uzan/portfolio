import { useMemo } from 'react';
import { DECODE } from '@/config/textEffects.config';
import { useSteps } from '@/hooks/useSteps';
import { decodeFrame } from '@/utils/decode.utils';

/** While `play` is on, scrambles `text` and settles one character per tick. Returns the frame to show. */
export function useDecodeText(text: string, play: boolean, stepMs: number = DECODE.stepMs): string {
  const length = Array.from(text).length;
  const settled = useSteps(length, stepMs, play, { resetOnStop: true, restartKey: text });

  // Memoized so an unrelated re-render doesn't reshuffle the glyphs between ticks.
  return useMemo(
    () => (settled === null ? text : decodeFrame(text, settled, Math.random)),
    [text, settled],
  );
}
