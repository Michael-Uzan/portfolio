import { gsap } from '@/lib/gsap';
import { FOOTER } from './footer.config';
import { spoonBend } from './footer.utils';

/** Bends every quote line like a spoon, then lets it spring back straight. */
export function bendLines(root: HTMLElement): void {
  const { bend, bendIn, snapBack } = FOOTER.quote;
  root.querySelectorAll('[data-quote-line]').forEach((line) => {
    const letters = line.querySelectorAll('[data-quote-letter]');
    const pose = (index: number) => spoonBend(index, letters.length, bend);

    gsap
      .timeline()
      .to(letters, {
        y: (index: number) => pose(index).y,
        rotation: (index: number) => pose(index).rotation,
        overwrite: true,
        ...bendIn,
      })
      .to(letters, { y: 0, rotation: 0, ...snapBack });
  });
}
