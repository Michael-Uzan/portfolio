import type { LetterPose, SpoonBend } from './footer.types';

/** `https://www.linkedin.com/in/name/` → `in/name`. */
export function linkedinHandle(href: string): string {
  return href.replace(/^https?:\/\/(www\.)?linkedin\.com\//, '').replace(/\/$/, '');
}

/** `https://github.com/name` → `github.com/name`. */
export function githubHandle(href: string): string {
  return href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
}

/** Where letter `index` of `count` sits on a bent spoon: ends stay put, the middle sags. */
export function spoonBend(index: number, count: number, bend: SpoonBend): LetterPose {
  if (count <= 1) {
    return { y: 0, rotation: 0 };
  }
  const along = Math.PI * (index / (count - 1));

  return { y: Math.sin(along) * bend.depthPx, rotation: Math.cos(along) * bend.tiltDeg };
}
