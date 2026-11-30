import { z } from 'zod';

export const terminalBlockSchema = z.object({
  id: z.string().min(1),
  lines: z.array(z.string()).refine((lines) => lines.some((line) => line.trim().length > 0), {
    message: 'a terminal block needs at least one non-empty line',
  }),
});

/** One block per bullet, so ids must be unique. */
export const terminalBlocksSchema = z
  .array(terminalBlockSchema)
  .min(1)
  .refine((blocks) => new Set(blocks.map((block) => block.id)).size === blocks.length, {
    message: 'terminal block ids must be unique',
  });
