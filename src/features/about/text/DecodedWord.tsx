import { useDecodeText } from '@/components/TextEffects/useDecodeText';
import { ABOUT_MOTION } from '@/config/about.config';

interface DecodedWordProps {
  word: string;
  play: boolean;
}

/**
 * While scrambling, the glyphs sit in a box sized by the real word, so wider glyphs never reflow the line.
 * Once settled it is plain text again, so punctuation after it cannot wrap away.
 */
export const DecodedWord = ({ word, play }: DecodedWordProps) => {
  const frame = useDecodeText(word, play, ABOUT_MOTION.decodeStepMs);

  return frame === word ? (
    word
  ) : (
    <span className="relative inline-block">
      <span className="sr-only">{word}</span>
      <span aria-hidden="true" className="invisible">
        {word}
      </span>
      <span aria-hidden="true" className="absolute inset-0 overflow-hidden whitespace-nowrap">
        {frame}
      </span>
    </span>
  );
};
