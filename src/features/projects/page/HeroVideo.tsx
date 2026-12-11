import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { HERO_VIDEO_CLASS } from './page.styles';

interface HeroVideoProps {
  video: string;
  /** Shown while the clip loads, and until play under reduced motion. */
  poster: string;
  label: string;
}

/** A silent demo clip on loop. Under reduced motion it waits for the play button. */
export const HeroVideo = ({ video, poster, label }: HeroVideoProps) => {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <video
      src={video}
      poster={poster}
      aria-label={label}
      autoPlay={!reducedMotion}
      muted
      loop
      playsInline
      controls
      preload={reducedMotion ? 'none' : 'auto'}
      className={HERO_VIDEO_CLASS}
    />
  );
};
