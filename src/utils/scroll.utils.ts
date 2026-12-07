import gsap from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { RABBIT_SCROLL } from '@/config/scroll.config';

gsap.registerPlugin(ScrollToPlugin);

export function scrollToSection(id: string, reducedMotion: boolean): void {
  const target = document.getElementById(id);
  if (!target) {
    return;
  }
  if (reducedMotion) {
    target.scrollIntoView({ behavior: 'auto' });

    return;
  }

  gsap.to(window, {
    scrollTo: { y: target, autoKill: true },
    duration: RABBIT_SCROLL.durationS,
    ease: RABBIT_SCROLL.ease,
  });
}
