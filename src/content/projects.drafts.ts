import { HIGHLIGHT_KIND, PLACEHOLDER_IMAGE, PLACEHOLDER_MARK } from '@/consts/projects.consts';
import type { ProjectHighlight } from '@/types/projects.types';

/** Marks a drafted line the owner must rewrite; a CI test fails while any `PLACEHOLDER` remains. */
export function draft(text: string): string {
  return `${PLACEHOLDER_MARK}: ${text}`;
}

function draftShot(caption: string): ProjectHighlight {
  return { kind: HIGHLIGHT_KIND.shot, image: PLACEHOLDER_IMAGE, caption: draft(caption) };
}

/** Four placeholder screenshots for a project that has no real media or numbers yet. */
export function draftShots(
  first: string,
  second: string,
  third: string,
  fourth: string,
): [ProjectHighlight, ProjectHighlight, ProjectHighlight, ProjectHighlight] {
  return [draftShot(first), draftShot(second), draftShot(third), draftShot(fourth)];
}
