import { describe, expect, it } from 'vitest';
import { PAGE_LOAD } from '@/config/projects.config';
import { decodeTickCount, loadBarText, loadInAt, loadTickMs } from './loadIn.utils';

const DECODE_TICKS = decodeTickCount();

describe('loadInAt', () => {
  it('fills the bar, then decodes, then is done', () => {
    expect(loadInAt(0)).toEqual({ phase: 'loading', filled: 0 });
    expect(loadInAt(PAGE_LOAD.blocks)).toEqual({ phase: 'decoding', filled: PAGE_LOAD.blocks });
    expect(loadInAt(PAGE_LOAD.blocks + DECODE_TICKS).phase).toBe('done');
  });

  it('is done on the first tick after the bar and decode, with no extra tick', () => {
    const lastTick = PAGE_LOAD.blocks + DECODE_TICKS;
    expect(loadInAt(lastTick - 1).phase).toBe('decoding');
    expect(loadInAt(lastTick).phase).toBe('done');
  });

  it('takes about 1.12 s in total', () => {
    expect((PAGE_LOAD.barS + PAGE_LOAD.decodeS) * 1000).toBeCloseTo(1120, 0);
  });
});

describe('decodeTickCount', () => {
  it('lasts at least the decode, and less than one tick longer', () => {
    const decodeMs = PAGE_LOAD.decodeS * 1000;
    expect(DECODE_TICKS * loadTickMs()).toBeGreaterThanOrEqual(decodeMs - 1);
    expect((DECODE_TICKS - 1) * loadTickMs()).toBeLessThan(decodeMs);
  });
});

describe('loadBarText', () => {
  it('names the program and shows the filled blocks', () => {
    expect(loadBarText('hlid', 3)).toBe(`LOADING hlid.exe ▮▮▮${'▯'.repeat(PAGE_LOAD.blocks - 3)}`);
  });
});
