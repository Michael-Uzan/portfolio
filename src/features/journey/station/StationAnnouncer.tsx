import { JOURNEY_TEXT } from '@/consts/journey.consts';
import type { JourneyStation } from '@/types/journey.types';

interface StationAnnouncerProps {
  station: JourneyStation | undefined;
  /** The last stop is showing: announce it instead of the station. */
  showEnding?: boolean;
}

/** Always mounted, never keyed: a live region only announces changes to one that already exists. */
export const StationAnnouncer = ({ station, showEnding = false }: StationAnnouncerProps) => {
  const product = station?.product;
  const productMessage = product ? ` ${product.name}: ${product.summary}` : '';
  const stationMessage = station
    ? `${station.title}, ${station.org}. ${station.summary}${productMessage}`
    : '';
  const endingMessage = `${JOURNEY_TEXT.whatsNextLabel}: ${JOURNEY_TEXT.whatsNextReply}`;
  const message = showEnding ? endingMessage : stationMessage;

  return (
    <p className="sr-only" aria-live="polite" aria-atomic="true">
      {message}
    </p>
  );
};
