import { z } from 'zod';

/** Blank lines are allowed as spacing, but at least one line must have text. */
export const terminalLinesSchema = z
  .array(z.string())
  .refine((lines) => lines.some((line) => line.trim().length > 0), {
    message: 'terminal needs at least one non-empty line',
  });
