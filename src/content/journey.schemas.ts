import { z } from 'zod';

export const stationKindSchema = z.enum(['degree', 'role', 'project']);

export const journeyStationSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'id must be kebab-case'),
  year: z.number().int().min(1990).max(2100),
  endYear: z.union([z.number().int(), z.literal('present')]).optional(),
  kind: stationKindSchema,
  title: z.string().min(1),
  org: z.string().min(1),
  summary: z.string().min(1),
  /** A product built there, shown under its own subtitle. */
  product: z.object({ name: z.string().min(1), summary: z.string().min(1) }).optional(),
  link: z.url().optional(),
});

export const journeySchema = z
  .array(journeyStationSchema)
  .min(1)
  .refine((stations) => new Set(stations.map((station) => station.id)).size === stations.length, {
    message: 'Station ids must be unique',
  })
  .refine(
    (stations) =>
      stations.every(
        (station, index) =>
          index === 0 || station.year >= (stations[index - 1]?.year ?? station.year),
      ),
    { message: 'Stations must be ordered oldest first' },
  );
