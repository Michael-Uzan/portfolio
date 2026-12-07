import type { CSSProperties } from 'react';
import type { JourneyStation } from '@/types/journey.types';
import { EndingCard } from '../ending/EndingCard';
import { StationCard } from './StationCard';

interface ActiveCardProps {
  station: JourneyStation | undefined;
  /** The last stop replaces the station card. */
  showEnding: boolean;
  play: boolean;
  className?: string;
  style?: CSSProperties;
}

/** Keyed so the typing restarts whenever the card switches. */
export const ActiveCard = ({ station, showEnding, play, className, style }: ActiveCardProps) => {
  if (showEnding) {
    return <EndingCard key="ending" play={play} className={className} style={style} />;
  }
  if (!station) {
    return null;
  }

  return (
    <StationCard
      key={station.id}
      station={station}
      play={play}
      className={className}
      style={style}
    />
  );
};
