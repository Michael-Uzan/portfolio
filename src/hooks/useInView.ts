import { useEffect, useState, type RefObject } from 'react';

/** True while the element is on screen. Assumes visible where IntersectionObserver is missing (jsdom). */
export function useInView(ref: RefObject<Element | null>, rootMargin?: string): boolean {
  const [inView, setInView] = useState(typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry?.isIntersecting ?? false);
      },
      { rootMargin },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [ref, rootMargin]);

  return inView;
}
