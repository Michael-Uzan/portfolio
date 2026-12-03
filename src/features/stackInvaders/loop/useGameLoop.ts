import { useEffect, useRef } from 'react';

/** One rAF loop while `running`; onFrame gets the ms since the last frame. Always calls the latest onFrame. */
export function useGameLoop(running: boolean, onFrame: (dtMs: number) => void): void {
  const onFrameRef = useRef(onFrame);

  useEffect(() => {
    onFrameRef.current = onFrame;
  });

  useEffect(() => {
    if (!running) {
      return undefined;
    }
    let last = performance.now();
    let id = requestAnimationFrame(function tick(now: number) {
      onFrameRef.current(now - last);
      last = now;
      id = requestAnimationFrame(tick);
    });

    return () => {
      cancelAnimationFrame(id);
    };
  }, [running]);
}
