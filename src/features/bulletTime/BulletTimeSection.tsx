import { useRef, useState } from 'react';
import neo1280 from '@/assets/bullet-time/neo-1280.webp';
import neo2400 from '@/assets/bullet-time/neo-2400.webp';
import neo3456 from '@/assets/bullet-time/neo-3456.webp';
import neo640 from '@/assets/bullet-time/neo-640.webp';
import { RainDecode } from '@/components/RainDecode';
import { SectionHeading, SectionShell } from '@/components/SectionShell';
import {
  BULLET_GROUP,
  BULLET_LOCK,
  NEO_FADE_MASK,
  NEO_DECODE_SCROLL,
  NEO_IMAGE,
  TAP_HINT,
} from '@/config/bulletTime.config';
import { SECTION_SHELLS } from '@/config/sectionShell.config';
import { cn } from '@/lib/utils';
import { useInView } from '@/hooks/useInView';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { BulletGroup } from './bullets/BulletGroup';
import { BulletTimeTerminal } from './terminal/BulletTimeTerminal';
import { GROUPS } from './bullets/bulletGroups';
import { useBulletReveal } from './bullets/useBulletReveal';
import { useBulletDrift } from './bullets/useBulletDrift';
import { useBulletTime } from './useBulletTime';

export const BulletTimeSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const inView = useInView(sectionRef);
  const [started, setStarted] = useState(false);
  const [doneKey, setDoneKey] = useState('');
  const [everStopped, setEverStopped] = useState(false);
  const { state, stop } = useBulletTime();
  const { holdGroup, releaseGroup, freezeGroup } = useBulletDrift({
    scopeRef: sectionRef,
    specs: GROUPS,
    round: state.round,
    enabled: !reducedMotion,
    paused: !inView,
  });

  useBulletReveal({ sectionRef, fieldRef, headingRef, enabled: !reducedMotion });

  const blockKey = `${state.round}:${state.stoppedIds.length}`;
  const typing = doneKey !== blockKey;
  // The intro locks without dimming, so the bullets are bright when the section first rests at top.
  const dimmed = typing && state.stoppedIds.length > 0;
  const hintGroupId = GROUPS[TAP_HINT.slotIndex]?.id;

  const shell = SECTION_SHELLS.bulletTime;

  // The intro types the first time the visitor actually reaches the section.
  if (inView && !started) {
    setStarted(true);
  }

  const handleStop = (id: string) => {
    freezeGroup(id);
    stop(id);
    setEverStopped(true);
  };

  const shouldShowHint = (id: string) => {
    const hintVisible = !typing && !everStopped;

    return hintVisible && id === hintGroupId;
  };

  const handleTypingDone = () => {
    setDoneKey(blockKey);
  };

  return (
    <SectionShell
      config={shell}
      sectionRef={sectionRef}
      fadeRefs={[photoRef, contentRef]}
      className="h-svh min-h-[34rem]"
    >
      <div ref={photoRef} className="absolute inset-x-0 top-0 -z-20 h-[70%] md:inset-0 md:h-full">
        <img
          src={neo1280}
          srcSet={`${neo640} 640w, ${neo1280} 1280w, ${neo2400} 2400w, ${neo3456} 3456w`}
          sizes="100vw"
          width={NEO_IMAGE.width}
          height={NEO_IMAGE.height}
          alt=""
          decoding="async"
          loading="lazy"
          style={{ maskImage: NEO_FADE_MASK }}
          className="size-full object-cover object-[40%_10%] opacity-70 md:object-[50%_20%]"
        />
      </div>
      {!reducedMotion ? <RainDecode {...NEO_DECODE_SCROLL} className="-z-20" /> : null}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_30%,transparent_30%,rgb(0_0_0/0.85)_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[45%] -z-10 h-[27%] bg-linear-to-b from-transparent to-black md:hidden"
      />
      <div
        ref={contentRef}
        className="absolute inset-0 flex flex-col items-center justify-end px-4 pb-6 md:pb-32"
      >
        <div ref={headingRef} className="pointer-events-none absolute inset-x-0 top-4 z-10 px-4">
          <SectionHeading {...shell.heading} rabbit={shell.eyebrowRabbit} />
        </div>
        <div
          ref={fieldRef}
          className="absolute inset-y-0 left-1/2 w-full -translate-x-1/2"
          style={{ maxWidth: BULLET_GROUP.fieldMaxWidthPx }}
        >
          <div
            className={cn(
              'absolute inset-0 transition-opacity',
              typing ? 'pointer-events-none' : '',
            )}
            style={{
              opacity: dimmed ? BULLET_LOCK.dimmedOpacity : 1,
              transitionDuration: `${BULLET_LOCK.transitionMs}ms`,
            }}
          >
            {GROUPS.map((spec, index) => (
              <BulletGroup
                key={`${state.round}:${spec.id}`}
                spec={spec}
                index={index}
                total={GROUPS.length}
                stopped={state.stoppedIds.includes(spec.id)}
                locked={typing}
                showHint={shouldShowHint(spec.id)}
                onHold={holdGroup}
                onRelease={releaseGroup}
                onStop={handleStop}
              />
            ))}
          </div>
        </div>
        <div className="relative flex w-full justify-center">
          {started ? (
            <BulletTimeTerminal
              key={blockKey}
              block={state.current}
              onTypingDone={handleTypingDone}
            />
          ) : null}
        </div>
      </div>
    </SectionShell>
  );
};
