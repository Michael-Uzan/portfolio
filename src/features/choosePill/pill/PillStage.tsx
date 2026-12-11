import type { RefObject } from 'react';
import hands1024 from '@/assets/pills/hands-1024.webp';
import hands1600 from '@/assets/pills/hands-1600.webp';
import hands640 from '@/assets/pills/hands-640.webp';
import { Button } from '@/components/ui/button';
import {
  HANDS_FADE_MASK,
  HANDS_IMAGE,
  PILL_HIT_MIN_PX,
  PILL_SPOTS,
} from '@/config/choosePill.config';
import { cn } from '@/lib/utils';
import { PILL } from '../choosePill.consts';
import { PILL_TONE } from '../choosePill.styles';
import type { BurstShot, Pill } from '../choosePill.types';
import { PillBurst } from '../burst/PillBurst';
import { PillCapsule } from './PillCapsule';

interface PillStageProps {
  chosen: Pill | null;
  /** The pill to burst; null for none (also when motion is reduced). */
  burst: BurstShot | null;
  onPick: (pill: Pill) => void;
  stageRef: RefObject<HTMLDivElement | null>;
  photoRef: RefObject<HTMLDivElement | null>;
  pillsRef: RefObject<HTMLDivElement | null>;
}

/**
 * Morpheus' hands with a glowing pill in each palm. The photo sits under the rain (-z-20); the pills
 * are a mouse/touch shortcut for the labelled buttons below, so they stay out of the tab order.
 */
export const PillStage = ({
  chosen,
  burst,
  onPick,
  stageRef,
  photoRef,
  pillsRef,
}: PillStageProps) => {
  return (
    <div
      ref={stageRef}
      className="relative w-full"
      style={{ aspectRatio: `${HANDS_IMAGE.width} / ${HANDS_IMAGE.height}` }}
    >
      <div ref={photoRef} className="absolute inset-0 -z-20">
        <img
          src={hands1024}
          srcSet={`${hands640} 640w, ${hands1024} 1024w, ${hands1600} 1600w`}
          sizes="(min-width: 1024px) 1024px, 100vw"
          width={HANDS_IMAGE.width}
          height={HANDS_IMAGE.height}
          alt=""
          decoding="async"
          loading="lazy"
          style={{ maskImage: HANDS_FADE_MASK }}
          className="size-full object-contain"
        />
      </div>
      <div ref={pillsRef} className="absolute inset-0">
        {[PILL.red, PILL.blue].map((pill) => {
          const spot = PILL_SPOTS[pill];
          const dimmed = chosen !== null && chosen !== pill;

          return (
            <Button
              key={pill}
              variant="ghost"
              size="none"
              aria-hidden="true"
              tabIndex={-1}
              data-pill={pill}
              onClick={() => {
                onPick(pill);
              }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-0 hover:bg-transparent dark:hover:bg-transparent"
              style={{
                left: `${spot.leftPct}%`,
                top: `${spot.topPct}%`,
                width: `max(${spot.widthPct}%, ${PILL_HIT_MIN_PX}px)`,
                minHeight: PILL_HIT_MIN_PX,
              }}
            >
              <span
                data-pill-sway={pill}
                className={cn(
                  'block w-full transition-[opacity,filter] duration-500',
                  chosen === pill ? PILL_TONE[pill].glowStrong : PILL_TONE[pill].glow,
                  PILL_TONE[pill].glowHover,
                  dimmed ? 'brightness-50 saturate-50 group-hover:brightness-75' : null,
                )}
                style={{ transform: `rotate(${spot.rotateDeg}deg)` }}
              >
                {/* Its own span: the sway span's transform is GSAP's, so the hover lift goes here. */}
                <span className="block transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none">
                  <PillCapsule pill={pill} />
                </span>
              </span>
              {burst?.pill === pill ? (
                <PillBurst key={burst.id} pill={pill} seed={burst.id} />
              ) : null}
            </Button>
          );
        })}
      </div>
    </div>
  );
};
