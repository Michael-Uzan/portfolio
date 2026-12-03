import { describe, expect, it } from 'vitest';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { createSeededRandom } from '@/utils/random.utils';
import { buildStreams } from './sideStreams.utils';

describe('buildStreams', () => {
  it('builds columns of the configured length with a timing in range', () => {
    const streams = buildStreams(4, createSeededRandom(1));
    const { length, durationS } = STACK_INVADERS.streams;
    expect(streams).toHaveLength(4);
    for (const stream of streams) {
      expect(Array.from(stream.text)).toHaveLength(length);
      expect(Array.from(stream.head)).toHaveLength(1);
      expect(stream.durationS).toBeGreaterThanOrEqual(durationS[0]);
      expect(stream.durationS).toBeLessThanOrEqual(durationS[1]);
    }
  });

  it('keeps the outer column bright', () => {
    expect(buildStreams(4, createSeededRandom(2))[0]?.opacity).toBe(1);
  });
});
