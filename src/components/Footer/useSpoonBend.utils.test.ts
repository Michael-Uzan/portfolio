import gsap from 'gsap';
import { describe, expect, it } from 'vitest';
import { bendLines } from './useSpoonBend.utils';

const LINE = `<p data-quote-line>${'<span data-quote-letter>a</span>'.repeat(3)}</p>`;

function createRoot(html: string): HTMLElement {
  const root = document.createElement('div');
  root.innerHTML = html;

  return root;
}

describe('bendLines', () => {
  it('animates the letters of every quote line', () => {
    const root = createRoot(LINE.repeat(2));

    bendLines(root);

    root.querySelectorAll('[data-quote-line]').forEach((line) => {
      const letters = Array.from(line.children);
      expect(gsap.getTweensOf(letters).length).toBeGreaterThan(0);
      gsap.killTweensOf(letters);
    });
  });

  it('does nothing without quote lines', () => {
    expect(() => {
      bendLines(createRoot(''));
    }).not.toThrow();
  });
});
