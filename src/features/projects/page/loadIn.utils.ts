import { PAGE_LOAD } from '@/config/projects.config';
import { LOAD_PHASE, LOAD_TEXT } from '../projects.consts';
import type { LoadIn } from '../projects.types';

/** One load-bar block per tick. */
export function loadTickMs(): number {
  return (PAGE_LOAD.barS * 1000) / PAGE_LOAD.blocks;
}

/** Decode length in whole ticks, rounded up so the decode never ends early. Whole ms keep float error out of the ceil. */
export function decodeTickCount(): number {
  const decodeMs = Math.round(PAGE_LOAD.decodeS * 1000);
  const barMs = Math.round(PAGE_LOAD.barS * 1000);

  return Math.ceil((decodeMs * PAGE_LOAD.blocks) / barMs);
}

/** Where the load-in is after `ticks` ticks: filling the bar, decoding the page, or done. Counted in whole ticks, so float sums never add a tick. */
export function loadInAt(ticks: number): LoadIn {
  const filled = Math.min(ticks, PAGE_LOAD.blocks);
  const decodeTicks = decodeTickCount();
  if (ticks < PAGE_LOAD.blocks) {
    return { phase: LOAD_PHASE.loading, filled };
  }
  if (ticks < PAGE_LOAD.blocks + decodeTicks) {
    return { phase: LOAD_PHASE.decoding, filled };
  }

  return { phase: LOAD_PHASE.done, filled };
}

/** `LOADING hlid.exe ▮▮▮▯▯▯▯▯` */
export function loadBarText(slug: string, filled: number): string {
  const blocks = LOAD_TEXT.full.repeat(filled) + LOAD_TEXT.empty.repeat(PAGE_LOAD.blocks - filled);

  return `${LOAD_TEXT.prefix} ${slug}${LOAD_TEXT.suffix} ${blocks}`;
}
