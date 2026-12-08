import type { z } from 'zod';
import type { choosePillSchema } from '@/content/choosePill.schemas';

export type ChoosePillContent = z.infer<typeof choosePillSchema>;
