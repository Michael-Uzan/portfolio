import type { z } from 'zod';
import type { stackCategorySchema, stackItemSchema } from '@/content/stack.schemas';

export type StackItem = z.infer<typeof stackItemSchema>;
export type StackCategory = z.infer<typeof stackCategorySchema>;
export type StackSprite = StackItem['sprite'];
