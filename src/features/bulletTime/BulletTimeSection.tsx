import { useRef, useState } from 'react';
import neo1280 from '@/assets/bullet-time/neo-1280.webp';
import neo2400 from '@/assets/bullet-time/neo-2400.webp';
import neo3456 from '@/assets/bullet-time/neo-3456.webp';
import neo640 from '@/assets/bullet-time/neo-640.webp';
import { SectionHeading } from '@/components/SectionHeading';
import { BULLET_FADE, BULLET_GROUP, NEO_IMAGE } from '@/config/bulletTime.config';
import { SECTION_HEADINGS, SECTION_IDS } from '@/consts/sections.consts';
import { useInView } from '@/hooks/useInView';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useScrollFade } from '@/hooks/useScrollFade';
import { BulletGroup } from './bullets/BulletGroup';
import { BulletTimeTerminal } from './terminal/BulletTimeTerminal';
import { GROUPS } from './bullets/bulletGroups';
import { NeoDecode } from './decode/NeoDecode';
import { NEO_FADE_MASK } from './decode/neoDecode.utils';
import { useBulletReveal } from './bullets/useBulletReveal';
import { useBulletDrift } from './bullets/useBulletDrift';
import { useBulletTime } from './useBulletTime';

export const BulletTimeSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const inView = useInView(sectionRef);
  const [started, setStarted] = useState(false);
  const { state, stop } = useBulletTime();
  const { holdGroup, releaseGroup, freezeGroup } = useBulletDrift({
    scopeRef: sectionRef,
    specs: GROUPS,
    round: state.round,
    enabled: !reducedMotion,
    paused: !inView,
  });

  useBulletReveal({ sectionRef, fieldRef, headingRef, enabled: !reducedMotion });
  useScrollFade({
    sectionRef,
    contentRefs: [photoRef, contentRef],
    veilRef,
    enabled: !reducedMotion,
    config: BULLET_FADE,
  });

  // The intro types the first time the visitor actually reaches the section.
  if (inView && !started) {
    setStarted(true);
  }

  const handleStop = (id: string) => {
    freezeGroup(id);
    stop(id);
  };

  return (
    <section
      ref={sectionRef}
      id={SECTION_IDS.bulletTime}
      aria-labelledby={SECTION_HEADINGS.bulletTime.id}
      className="relative h-svh min-h-[34rem] overflow-hidden"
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
      {!reducedMotion && <NeoDecode />}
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
          <SectionHeading {...SECTION_HEADINGS.bulletTime} />
        </div>
        <div
          ref={fieldRef}
          className="absolute inset-y-0 left-1/2 w-full -translate-x-1/2"
          style={{ maxWidth: BULLET_GROUP.fieldMaxWidthPx }}
        >
          {GROUPS.map((spec, index) => (
            <BulletGroup
              key={`${state.round}:${spec.id}`}
              spec={spec}
              index={index}
              total={GROUPS.length}
              stopped={state.stoppedIds.includes(spec.id)}
              onHold={holdGroup}
              onRelease={releaseGroup}
              onStop={handleStop}
            />
          ))}
        </div>
        <div className="relative flex w-full justify-center">
          {started && (
            <BulletTimeTerminal
              key={`${state.round}:${state.stoppedIds.length}`}
              block={state.current}
            />
          )}
        </div>
      </div>
      <div
        ref={veilRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-black opacity-0"
      />
    </section>
  );
};
