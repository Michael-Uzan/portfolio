import { z } from 'zod';
import { markedText } from './markedText.schemas';

const cardSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  body: markedText,
});

export const aboutSchema = z.object({
  paragraphs: z.array(markedText).min(1),
  cards: z
    .array(cardSchema)
    .min(1)
    .refine((cards) => new Set(cards.map((card) => card.id)).size === cards.length, 'Duplicate id'),
  offScreen: z.object({ label: z.string().min(1), text: z.string().min(1) }),
});
