import { PAGE_LOAD } from '@/config/projects.config';
import { LOAD_PHASE, LOAD_TEXT } from '../projects.consts';
import type { LoadIn } from '../projects.types';

/** One load-bar block per tick. */
export function loadTickMs(): number {
  return (PAGE_LOAD.barS * 1000) / PAGE_LOAD.blocks;
}

/** Where the load-in is after `ticks` ticks: filling the bar, decoding the page, or done. */
export function loadInAt(ticks: number): LoadIn {
  const elapsedMs = ticks * loadTickMs();
  const filled = Math.min(ticks, PAGE_LOAD.blocks);
  if (elapsedMs < PAGE_LOAD.barS * 1000) {
    return { phase: LOAD_PHASE.loading, filled };
  }
  if (elapsedMs < (PAGE_LOAD.barS + PAGE_LOAD.decodeS) * 1000) {
    return { phase: LOAD_PHASE.decoding, filled };
  }

  return { phase: LOAD_PHASE.done, filled };
}

/** `LOADING hlid.exe ▮▮▮▯▯▯▯▯` */
export function loadBarText(slug: string, filled: number): string {
  const blocks = LOAD_TEXT.full.repeat(filled) + LOAD_TEXT.empty.repeat(PAGE_LOAD.blocks - filled);

  return `${LOAD_TEXT.prefix} ${slug}${LOAD_TEXT.suffix} ${blocks}`;
}
