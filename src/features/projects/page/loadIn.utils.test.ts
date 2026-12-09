import { describe, expect, it } from 'vitest';
import { PAGE_LOAD } from '@/config/projects.config';
import { loadBarText, loadInAt } from './loadIn.utils';

const DECODE_TICKS = Math.ceil((PAGE_LOAD.decodeS / PAGE_LOAD.barS) * PAGE_LOAD.blocks);

describe('loadInAt', () => {
  it('fills the bar, then decodes, then is done', () => {
    expect(loadInAt(0)).toEqual({ phase: 'loading', filled: 0 });
    expect(loadInAt(PAGE_LOAD.blocks)).toEqual({ phase: 'decoding', filled: PAGE_LOAD.blocks });
    expect(loadInAt(PAGE_LOAD.blocks + DECODE_TICKS).phase).toBe('done');
  });
});

describe('loadBarText', () => {
  it('names the program and shows the filled blocks', () => {
    expect(loadBarText('hlid', 3)).toBe(`LOADING hlid.exe ▮▮▮${'▯'.repeat(PAGE_LOAD.blocks - 3)}`);
  });
});
