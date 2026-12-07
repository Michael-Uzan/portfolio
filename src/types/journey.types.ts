import type { z } from 'zod';
import type { journeyStationSchema, stationKindSchema } from '@/content/journey.schemas';

export type StationKind = z.infer<typeof stationKindSchema>;
export type JourneyStation = z.infer<typeof journeyStationSchema>;

/** Where a station sits on the route: across (0 left → 1 right) and how far below the previous point (px). */
export interface StationSlot {
  xRatio: number;
  gapY: number;
}
