import { useEffect, useRef, useState } from 'react';
import { PWA_TEXT } from '@/consts/pwa.consts';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { HERO_VIDEO_CLASS } from './page.styles';

interface HeroVideoProps {
  video: string;
  /** Shown while the clip loads, and until play under reduced motion. */
  poster: string;
  label: string;
}

/**
 * A silent demo clip on loop. Under reduced motion it waits for the play button.
 * Videos are never cached for offline use: offline, the poster stays and a note says why.
 */
export const HeroVideo = ({ video, poster, label }: HeroVideoProps) => {
  const reducedMotion = usePrefersReducedMotion();
  const online = useOnlineStatus();
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  /** A failed load is retried on reconnect only if we were offline while it was failed (not for a 404). */
  const wasOffline = useRef(false);

  useEffect(() => {
    // Back online after a failed load: ask the browser to fetch the clip again.
    if (failed && !online) {
      wasOffline.current = true;
    }
    if (failed && online && wasOffline.current) {
      wasOffline.current = false;
      ref.current?.load();
    }
  }, [failed, online]);

  return (
    <div className="relative">
      <video
        ref={ref}
        src={video}
        poster={poster}
        aria-label={label}
        autoPlay={!reducedMotion}
        muted
        loop
        playsInline
        controls
        preload={reducedMotion ? 'none' : 'auto'}
        onError={() => {
          setFailed(true);
        }}
        onLoadedData={() => {
          setFailed(false);
        }}
        className={HERO_VIDEO_CLASS}
      />
      <div role="status" aria-live="polite" className="pointer-events-none absolute top-2 left-2">
        {failed && !online ? (
          <p className="rounded-md bg-black/80 px-2 py-1 font-terminal text-lg text-matrix">
            {PWA_TEXT.videoOffline}
          </p>
        ) : null}
      </div>
    </div>
  );
};
