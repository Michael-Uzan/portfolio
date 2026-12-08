import type { TitleSplit } from '../sectionShell.types';
import { SPLIT_GLOW_PX, TITLE_HALF_CLIP } from './heading.styles';
import { splitHalfStyle } from './heading.utils';

interface SplitTextProps {
  text: string;
  split: TitleSplit;
  /** The big title glows; the small eyebrow stays crisp. */
  glow?: boolean;
}

/** The text twice on top of itself: left half in one colour, right half in the other. Read once. */
export const SplitText = ({ text, split, glow = false }: SplitTextProps) => {
  const glowPx = glow ? SPLIT_GLOW_PX : 0;

  return (
    <span className="relative inline-block">
      <span data-title-half style={splitHalfStyle(split.left, TITLE_HALF_CLIP.left, glowPx)}>
        {text}
      </span>
      <span
        data-title-half
        aria-hidden="true"
        className="absolute inset-0"
        style={splitHalfStyle(split.right, TITLE_HALF_CLIP.right, glowPx)}
      >
        {text}
      </span>
    </span>
  );
};
