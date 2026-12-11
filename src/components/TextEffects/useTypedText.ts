import { TYPING } from '@/config/textEffects.config';
import { useSteps } from '@/hooks/useSteps';
import { typedSlice } from '@/utils/decode.utils';

/** Types `text` one character per tick. `play` is read at mount: mount the typing element when it should start. `onDone` should be stable (a state setter). */
export function useTypedText(
  text: string,
  play: boolean,
  onDone?: () => void,
  charMs: number = TYPING.charMs,
): string {
  const length = Array.from(text).length;
  const count = useSteps(length, charMs, play, { onDone, startAtZero: true, restartKey: text });

  return count === null ? text : typedSlice(text, count);
}
