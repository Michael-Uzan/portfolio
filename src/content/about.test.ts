import { describe, expect, it } from 'vitest';
import { about } from './about';
import { aboutSchema } from './about.schemas';

describe('about content', () => {
  it('passes the about schema', () => {
    expect(aboutSchema.safeParse(about).error?.issues).toBeUndefined();
  });

  it('rejects an unclosed highlight marker', () => {
    expect(aboutSchema.safeParse({ ...about, paragraphs: ['I **build'] }).success).toBe(false);
  });

  it('rejects duplicate card ids', () => {
    const [card] = about.cards;
    expect(aboutSchema.safeParse({ ...about, cards: [card, card] }).success).toBe(false);
  });
});
