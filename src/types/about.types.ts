import type { z } from 'zod';
import type { aboutSchema } from '@/content/about.schemas';

export type About = z.infer<typeof aboutSchema>;
export type AboutCardContent = About['cards'][number];
