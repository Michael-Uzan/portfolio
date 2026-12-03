import { useEffect, useRef } from 'react';

/** Off screen or tab hidden → onPause. Coming back stays paused until a tap. */
export function usePauseWhenHidden(inView: boolean, onPause: () => void): void {
  const onPauseRef = useRef(onPause);

  useEffect(() => {
    onPauseRef.current = onPause;
  });

  useEffect(() => {
    if (!inView) {
      onPauseRef.current();
    }
    const onVisibility = () => {
      if (document.hidden) {
        onPauseRef.current();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [inView]);
}
