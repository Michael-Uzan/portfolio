import { Terminal } from '@/components/Terminal';
import { profile } from '@/content/profile';
import { terminalLines } from '@/content/terminal';
import { HomeLinks } from './HomeLinks';
import { HomeScrollCue } from './HomeScrollCue';
import { ProfilePhoto } from './ProfilePhoto';

export const HomeSection = () => {
  return (
    <section
      aria-labelledby="home-title"
      data-rain-home
      className="relative isolate flex min-h-svh flex-col items-center justify-center gap-6 overflow-hidden px-4 pt-8 pb-8 text-center"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-black/60 via-black/35 to-black/70"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-5 bg-[radial-gradient(ellipse_at_center,rgb(0_0_0/0.8)_0%,rgb(0_0_0/0.45)_35%,transparent_70%)]"
      />
      <ProfilePhoto />
      <div>
        <h1
          id="home-title"
          className="font-display text-6xl leading-none text-matrix text-glow uppercase md:text-7xl"
        >
          {profile.name}
        </h1>
        <p className="mt-2 font-display text-2xl tracking-wide text-white text-glow uppercase md:text-3xl">
          {profile.headline}
        </p>
      </div>
      <HomeLinks />
      <Terminal
        lines={terminalLines}
        label="Message from the Matrix"

        className="w-full max-w-xl"
      />
      <HomeScrollCue />
    </section>
  );
};
