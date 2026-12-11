import { useReducer, type CSSProperties } from 'react';
import { TerminalCursor } from '@/components/TerminalCursor';
import { cn } from '@/lib/utils';
import type { JourneyStation } from '@/types/journey.types';
import { TypedText } from '@/components/TextEffects/TypedText';
import { formatPeriod } from './formatPeriod';
import { TERMINAL_CARD_CLASS } from './station.styles';
import { cardCommand } from './station.utils';

interface StationCardProps {
  station: JourneyStation;
  /** Type the summary (motion on). Read at mount: key the card by station. */
  play: boolean;
  className?: string;
  style?: CSSProperties;
}

/** Active station as a small terminal. Announced by StationAnnouncer, not by this card. */
export const StationCard = ({ station, play, className, style }: StationCardProps) => {
  const [summaryDone, finishSummary] = useReducer(() => true, !play);
  const product = summaryDone ? station.product : undefined;

  return (
    <div className={cn(TERMINAL_CARD_CLASS, className)} style={style}>
      <p className="text-white">{cardCommand(station.id)}</p>
      <p className="mt-1 text-base leading-tight">
        {formatPeriod(station)} · {station.org} · {station.title}
      </p>
      <p className="mt-2 text-lg leading-snug">
        <TypedText text={station.summary} play={play} onDone={finishSummary} />
        {product ? null : <TerminalCursor />}
      </p>
      {product ? (
        <>
          <p className="mt-3 text-lg leading-tight text-white">&gt; {product.name}</p>
          <p className="mt-1 text-lg leading-snug">
            <TypedText text={product.summary} play={play} />
            <TerminalCursor />
          </p>
        </>
      ) : null}
    </div>
  );
};
