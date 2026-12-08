import { useCallback, useState } from 'react';
import type { CSSProperties } from 'react';
import { TerminalCursor } from '@/components/TerminalCursor';
import { JOURNEY_TEXT } from '@/consts/journey.consts';
import { cn } from '@/lib/utils';
import { TypedText } from '@/components/TextEffects/TypedText';
import { TERMINAL_CARD_CLASS } from '../station/station.styles';

interface EndingCardProps {
  /** Type the command (motion on). Read at mount: key the card. */
  play: boolean;
  className?: string;
  style?: CSSProperties;
}

/** The last stop as a terminal card. The reply waits for the command so the cursor never trails a half-typed line. */
export const EndingCard = ({ play, className, style }: EndingCardProps) => {
  const [commandDone, setCommandDone] = useState(false);
  const markCommandDone = useCallback(() => {
    setCommandDone(true);
  }, []);
  const showReply = commandDone || !play;

  return (
    <div className={cn(TERMINAL_CARD_CLASS, className)} style={style}>
      <p className="text-white">
        <TypedText text={JOURNEY_TEXT.whatsNextCommand} play={play} onDone={markCommandDone} />
      </p>
      {showReply ? (
        <p className="mt-1 text-lg text-matrix/70">
          {JOURNEY_TEXT.whatsNextReply}
          <TerminalCursor />
        </p>
      ) : null}
    </div>
  );
};
