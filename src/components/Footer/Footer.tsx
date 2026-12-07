import { profile } from '@/content/profile';
import { FooterContact } from './FooterContact';
import { FooterLogo } from './FooterLogo';
import { FooterNav } from './FooterNav';
import { FooterSignOff } from './FooterSignOff';
import { FooterSocial } from './FooterSocial';

/** Green glass over the page rain: translucent + blur, never opaque, so the rain shows through. */
export const Footer = () => {
  return (
    <footer className="px-4 pt-16 pb-6 md:px-8 md:pt-24">
      <div className="mx-auto grid max-w-6xl gap-8 rounded-2xl border border-matrix/30 bg-matrix-deep/40 p-6 shadow-[0_0_40px_rgb(31_168_79/0.15)] backdrop-blur-md md:grid-cols-3 md:gap-12 md:p-10">
        <div className="flex min-w-0 flex-wrap items-end justify-between gap-x-4 gap-y-5 md:flex-col md:flex-nowrap md:items-start">
          <FooterLogo />
          <FooterSocial />
        </div>
        <div className="min-w-0">
          <FooterNav />
        </div>
        <FooterContact />
      </div>
      <div className="mx-auto mt-4 flex max-w-6xl flex-col gap-2 px-2 text-sm text-white/60 md:flex-row md:items-center md:justify-between">
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
        <FooterSignOff />
      </div>
    </footer>
  );
};
