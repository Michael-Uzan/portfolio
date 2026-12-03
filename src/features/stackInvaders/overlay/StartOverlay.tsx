import { Button } from '@/components/ui/button';
import { POINTER_VERB } from './overlay.consts';

interface StartOverlayProps {
  ready: boolean;
  /** Touch device: say "tap" instead of "click". */
  coarse: boolean;
  onStart: () => void;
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
      className="absolute inset-0 z-10 flex-col gap-3 rounded-none bg-black/70 whitespace-normal hover:bg-black/70"
    >
      <span className="font-terminal text-3xl text-[#00ff41] [text-shadow:0_0_10px_#00ff41]">
        {ready ? 'Wake up, visitor…' : 'Paused'}
      </span>
      <span className="text-sm text-neutral-200">
        {ready ? `The bugs have you. ${verb} anywhere to fire.` : `${verb} to resume`}
      </span>
    </Button>
  );
};
