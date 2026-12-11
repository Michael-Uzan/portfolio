import { splitHighlights } from '@/utils/highlight.utils';
import { PROJECTS_INTRO } from '../projects.consts';

interface IntroProps {
  /** Hover opens a card here; otherwise the text asks for a tap. */
  hovers: boolean;
}

export const Intro = ({ hovers }: IntroProps) => {
  const text = hovers ? PROJECTS_INTRO.hover : PROJECTS_INTRO.touch;

  return (
    <p className="max-w-[470px] text-center text-sm text-neutral-300">
      {splitHighlights(text).map((segment, index) =>
        segment.highlight ? (
          <strong key={`${index}:${segment.text}`} className="font-normal text-matrix">
            {segment.text}
          </strong>
        ) : (
          segment.text
        ),
      )}
    </p>
  );
};
