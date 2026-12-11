import { Suspense, type Ref } from 'react';
import { OfflineBadge } from '@/components/Pwa';
import { profile } from '@/content/profile';
import { FooterContact } from './FooterContact';
import { FooterLogo } from './FooterLogo';
import { FooterNav } from './FooterNav';
import { FooterQuoteFallback } from './FooterQuoteFallback';
import { FooterSignOff } from './FooterSignOff';
import { FooterSocial } from './FooterSocial';
import { LazyFooterQuote } from './LazyFooterQuote';

interface FooterProps {
  /** Lets the connection message know when the footer is on screen. */
  ref?: Ref<HTMLElement>;
}

/** Green glass over the page rain: translucent + blur, never opaque, so the rain shows through. */
export const Footer = ({ ref }: FooterProps) => {
  return (
    <footer ref={ref} className="px-4 pt-16 pb-6 md:px-8 md:pt-24">
      <div className="mx-auto grid max-w-6xl gap-8 rounded-2xl border border-matrix/30 bg-matrix-deep/40 p-6 shadow-[0_0_40px_rgb(74_222_128/0.15)] backdrop-blur-md md:p-10 lg:grid-cols-[1fr_1fr_auto] lg:gap-12 xl:grid-cols-3">
        <div className="flex min-w-0 flex-wrap items-end justify-between gap-x-4 gap-y-5 lg:flex-col lg:flex-nowrap lg:items-start">
          <div>
            <FooterLogo />
            {/* Indented past the rabbit so it sits under the name. */}
            <p className="mt-1 pl-16 font-terminal text-lg leading-tight text-balance text-matrix md:pl-20">
              {profile.headline}
            </p>
          </div>
          <Suspense fallback={<FooterQuoteFallback />}>
            <LazyFooterQuote />
          </Suspense>
          <FooterSocial />
        </div>
        <div className="min-w-0">
          <FooterNav />
        </div>
        <FooterContact />
      </div>
      <div className="mx-auto mt-4 flex max-w-6xl flex-col-reverse gap-2 px-2 text-sm text-white/60 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <p>
            © {new Date().getFullYear()} {profile.name}
          </p>
          <OfflineBadge />
        </div>
        <FooterSignOff />
      </div>
    </footer>
  );
};
