import { CountUp } from '@/components/CountUp';
import { StableDecode } from './StableDecode';
import { splitHighlights } from '@/utils/highlight.utils';
import { percentValue } from '../about.utils';

interface HighlightedTextProps {
  text: string;
  play: boolean;
}

/** Highlighted words decode (percentages count up), then keep a soft green glow. */
export const HighlightedText = ({ text, play }: HighlightedTextProps) => {
  return (
    <>
      {splitHighlights(text).map((segment, index) => {
        if (!segment.highlight) {
          return segment.text;
        }
        const percent = percentValue(segment.text);

        return (
          // The same word can be highlighted twice, and segments never reorder.
          <strong key={`${index}:${segment.text}`} className="about-highlight">
            {percent === null ? (
              <StableDecode text={segment.text} play={play} />
            ) : (
              <CountUp target={percent} play={play} suffix="%" />
            )}
          </strong>
        );
      })}
    </>
  );
};
