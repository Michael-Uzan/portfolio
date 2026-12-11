import { useMemo, type RefObject } from 'react';
import { Terminal } from '@/components/Terminal';
import { choosePill } from '@/content/choosePill';
import { cn } from '@/lib/utils';
import { PILL, PILL_PANEL_ID } from '../choosePill.consts';
import { PILL_TONE } from '../choosePill.styles';
import type { MailPreset, Pill, PillStatus } from '../choosePill.types';
import { MailActions } from './MailActions';
import { ShareActions } from './ShareActions';

interface PillPanelProps {
  chosen: Pill | null;
  preset: MailPreset;
  onPreset: (preset: MailPreset) => void;
  statusLine: string;
  onCopy: (text: string, done: PillStatus) => void;
  onShow: (done: PillStatus) => void;
  panelRef: RefObject<HTMLDivElement | null>;
}

/** One card in the pill's colour: types the pill's command, then shows its actions. */
export const PillPanel = ({
  chosen,
  preset,
  onPreset,
  statusLine,
  onCopy,
  onShow,
  panelRef,
}: PillPanelProps) => {
  // Stable per pill: the typewriter restarts whenever its lines change, and status updates re-render.
  const lines = useMemo(() => (chosen ? [choosePill.pills[chosen].command] : []), [chosen]);

  return (
    <div ref={panelRef} id={PILL_PANEL_ID} className="w-full max-w-3xl">
      {chosen ? (
        // Keyed by pill so switching pills types again.
        <Terminal
          key={chosen}
          lines={lines}
          label={choosePill.actions.panel}
          className={PILL_TONE[chosen].terminal}
        >
          {chosen === PILL.red ? (
            <MailActions preset={preset} onPreset={onPreset} onCopy={onCopy} onShow={onShow} />
          ) : (
            <ShareActions onCopy={onCopy} onShow={onShow} />
          )}
        </Terminal>
      ) : null}
      {/* Outside the card: a live region must stay mounted to be heard. */}
      <p
        role="status"
        aria-live="polite"
        className={cn(
          'mt-3 min-h-[1lh] font-terminal text-xl',
          chosen ? PILL_TONE[chosen].quiet : 'text-matrix',
        )}
      >
        {statusLine}
      </p>
    </div>
  );
};
