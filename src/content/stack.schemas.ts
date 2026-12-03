import { z } from 'zod';

/** Order here is the order of the groups on the win screen. */
export const stackCategorySchema = z.enum(['ai', 'frontend', 'backend', 'workflow', 'languages']);

export const stackItemSchema = z.object({
  name: z.string().min(1),
  /** Short text on the bug itself; the full name goes in the list. */
  label: z.string().min(1).max(8),
  category: stackCategorySchema,
  /** Brand color; the bug shows it muted. */
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  sprite: z.enum(['a', 'b']),
});

/** One bug per tech, so names must be unique. */
export const stackSchema = z
  .array(stackItemSchema)
  .min(1)
  .refine((items) => new Set(items.map((item) => item.name)).size === items.length, {
    message: 'stack names must be unique',
  });
