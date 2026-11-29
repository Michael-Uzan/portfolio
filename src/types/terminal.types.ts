import type { z } from 'zod';
import type { terminalLinesSchema } from '@/content/terminal.schemas';

export type TerminalLines = z.infer<typeof terminalLinesSchema>;
