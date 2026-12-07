import gsap from 'gsap';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RABBIT_SCROLL } from '@/config/scroll.config';
import { scrollToSection } from './scroll.utils';

const ID = 'next';

function addTarget() {
  const target = document.createElement('section');
  target.id = ID;
  const scrollIntoView = vi.fn();
  target.scrollIntoView = scrollIntoView;
  document.body.append(target);

  return { target, scrollIntoView };
}

describe('scrollToSection', () => {
  afterEach(() => {
    document.getElementById(ID)?.remove();
  });

  it('glides to the section with a slow GSAP tween', () => {
    const { target } = addTarget();
    const tween = vi.spyOn(gsap, 'to');

    scrollToSection(ID, false);

    expect(tween).toHaveBeenCalledWith(
      window,
      expect.objectContaining({
        scrollTo: { y: target, autoKill: true },
        duration: RABBIT_SCROLL.durationS,
        ease: RABBIT_SCROLL.ease,
      }),
    );
  });

  it('jumps straight there with reduced motion', () => {
    const { scrollIntoView } = addTarget();
    const tween = vi.spyOn(gsap, 'to');

    scrollToSection(ID, true);

    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto' });
    expect(tween).not.toHaveBeenCalled();
  });

  it('does nothing when the section is missing', () => {
    const tween = vi.spyOn(gsap, 'to');

    scrollToSection(ID, false);

    expect(tween).not.toHaveBeenCalled();
  });
});
