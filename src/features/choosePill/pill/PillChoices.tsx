import { Button } from '@/components/ui/button';
import { choosePill } from '@/content/choosePill';
import { cn } from '@/lib/utils';
import { splitHighlights } from '@/utils/highlight.utils';
import { PILL, PILL_PANEL_ID } from '../choosePill.consts';
import { PILL_TONE } from '../choosePill.styles';
import type { Pill } from '../choosePill.types';

interface PillChoicesProps {
  chosen: Pill | null;
  onPick: (pill: Pill) => void;
}

/** The labelled pill buttons (the keyboard and screen-reader way to choose), each with its movie line. */
export const PillChoices = ({ chosen, onPick }: PillChoicesProps) => {
  return (
    <div className="grid w-full grid-cols-2 gap-3 md:gap-8">
      {[PILL.red, PILL.blue].map((pill) => {
        const { name, action, line } = choosePill.pills[pill];

        return (
          <div key={pill} className="flex flex-col items-center gap-3 text-center">
            <Button
              variant="ghost"
              size="none"
              aria-expanded={chosen === pill}
              aria-controls={PILL_PANEL_ID}
              onClick={() => {
                onPick(pill);
              }}
              className={cn(
                'min-h-14 w-full max-w-64 rounded-full border bg-black/60 px-4 py-2 font-terminal text-2xl leading-none whitespace-normal md:text-3xl',
                PILL_TONE[pill].control,
              )}
            >
              <span className="flex flex-col items-center gap-1">
                <span>{name}</span>
                {/* A real space, so the two lines are read as "Red pill email me". */}{' '}
                <span className="text-base leading-none opacity-85 max-[360px]:text-sm max-[360px]:leading-none md:text-lg">
                  {action}
                </span>
              </span>
            </Button>
            <p className="text-glow max-w-xs text-sm leading-snug whitespace-pre-line text-white/80 md:text-base">
              {splitHighlights(line).map((segment, index) => (
                <span key={index} className={segment.highlight ? PILL_TONE[pill].word : undefined}>
                  {segment.text}
                </span>
              ))}
            </p>
          </div>
        );
      })}
    </div>
  );
};
