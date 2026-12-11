import { RabbitCue } from '@/components/RabbitCue';
import { SECTION_IDS } from '@/consts/sections.consts';
import { useRef } from 'react';
import { Terminal } from '@/components/Terminal';
import { profile } from '@/content/profile';
import { terminalLines } from '@/content/terminal';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useScrollFade } from '@/hooks/useScrollFade';
import { HomeLinks } from './links/HomeLinks';
import { ProfilePhoto } from './ProfilePhoto';
import { HOME_FADE } from '@/config/home.config';
import { HOME_FLUID_VARS } from './home.styles';

export const HomeSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useScrollFade({
    sectionRef,
    contentRefs: [contentRef],
    veilRef,
    enabled: !reducedMotion,
    config: HOME_FADE,
  });

  return (
    <section
      id={SECTION_IDS.home}
      ref={sectionRef}
      aria-labelledby="home-title"
      data-rain-home
      style={HOME_FLUID_VARS}
      className="relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 py-6 text-center md:py-8"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-black/60 via-black/35 to-black/70"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-5 bg-[radial-gradient(ellipse_at_center,rgb(0_0_0/0.8)_0%,rgb(0_0_0/0.45)_35%,transparent_70%)]"
      />
      <div
        ref={contentRef}
        data-home-content
        className="flex w-full flex-col items-center gap-(--home-gap) md:gap-6"
      >
        <ProfilePhoto />
        <div>
          <h1
            id="home-title"
            className="font-display text-(length:--home-title) leading-none text-matrix text-glow uppercase md:text-7xl"
          >
            {profile.name}
          </h1>
          <p className="mt-2 font-display text-(length:--home-headline) tracking-wide text-white text-glow uppercase md:text-3xl">
            {profile.headline}
          </p>
        </div>
        <HomeLinks />
        <Terminal
          lines={terminalLines}
          label="Message from the Matrix"
          className="w-full max-w-xl text-(length:--home-terminal) leading-tight md:text-2xl"
        />
        <RabbitCue targetId={SECTION_IDS.projects} className="z-10 mt-2 md:mt-6" />
      </div>
      <div
        ref={veilRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-black opacity-0"
      />
    </section>
  );
};
