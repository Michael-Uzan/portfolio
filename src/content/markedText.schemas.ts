import { z } from 'zod';

/** Text that may mark words with `**…**`; an unclosed mark is an error. */
export const markedText = z
  .string()
  .trim()
  .min(1)
  .refine((text) => text.split('**').length % 2 === 1, 'Unclosed ** highlight');
