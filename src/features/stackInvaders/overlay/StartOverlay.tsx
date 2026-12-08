import type { MouseEvent } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { POINTER_VERB } from './overlay.consts';

interface StartOverlayProps {
  ready: boolean;
  /** Touch device: say "tap" instead of "click". */
  coarse: boolean;
  onStart: (event: MouseEvent<HTMLButtonElement>) => void;
}

/** First screen (ready) and the pause screen. */
export const StartOverlay = ({ ready, coarse, onStart }: StartOverlayProps) => {
  const verb = coarse ? POINTER_VERB.coarse : POINTER_VERB.fine;

  return (
    <Button
      type="button"
      variant="ghost"
      size="none"
      onClick={onStart}
      className={cn(
        'absolute inset-0 z-10 flex-col gap-3 rounded-none whitespace-normal',
        // Lighter before the start, so the waiting bugs and the firing cone show through.
        ready
          ? 'bg-black/40 hover:bg-black/40 dark:hover:bg-black/40'
          : 'bg-black/70 hover:bg-black/70 dark:hover:bg-black/70',
      )}
    >
      <span className="font-terminal text-3xl text-matrix [text-shadow:0_0_10px_#4ade80]">
        {ready ? 'Wake up, visitor…' : 'Paused'}
      </span>
      <span className="text-sm text-neutral-200">
        {ready ? `The bugs have you. ${verb} to shoot.` : `${verb} to resume`}
      </span>
    </Button>
  );
};
