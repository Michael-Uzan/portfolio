import { ScrollTrigger } from '@/lib/scrollTrigger';
import { useEffect } from 'react';

/**
 * A web font that arrives after mount re-wraps text and moves every section below it, but ScrollTrigger
 * only re-measures on its own at `load` and resize. Without this, scroll animations run off position.
 */
export function useRefreshOnFontLoad(): void {
  useEffect(() => {
    // jsdom has no FontFaceSet.
    if (!('fonts' in document)) {
      return;
    }
    const fonts: FontFaceSet = document.fonts;
    const refresh = () => {
      ScrollTrigger.refresh();
    };
    fonts.addEventListener('loadingdone', refresh);

    return () => {
      fonts.removeEventListener('loadingdone', refresh);
    };
  }, []);
}
