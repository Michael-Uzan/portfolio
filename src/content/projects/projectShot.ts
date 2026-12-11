import { HIGHLIGHT_KIND } from '@/consts/projects.consts';
import type { ProjectHighlight } from '@/types/projects.types';

/** A screenshot highlight tile: the image and its caption. */
export function projectShot(image: string, caption: string): ProjectHighlight {
  return { kind: HIGHLIGHT_KIND.shot, image, caption };
}
