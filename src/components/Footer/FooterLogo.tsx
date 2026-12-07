import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Rabbit } from 'lucide-react';
import { useRef } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { SECTION_IDS } from '@/consts/sections.consts';
import { profile } from '@/content/profile';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { ROUTES } from '@/routes/routes.consts';
import { scrollToSection } from '@/utils/scroll.utils';
import { FOOTER } from './footer.config';
import { FOOTER_LABELS } from './footer.consts';

gsap.registerPlugin(useGSAP);

/** The white rabbit: hops, then takes you back up to Home. */
export const FooterLogo = () => {
  const reducedMotion = usePrefersReducedMotion();
  const scope = useRef<HTMLButtonElement>(null);
  const rabbit = useRef<SVGSVGElement>(null);
  const { contextSafe } = useGSAP({ scope });
  const navigate = useNavigate();

  // On a page without Home (404), go to the home page instead of scrolling.
  const goHome = (instant: boolean) => {
    if (document.getElementById(SECTION_IDS.home)) {
      scrollToSection(SECTION_IDS.home, instant);

      return;
    }
    void navigate(ROUTES.home);
  };

  // contextSafe is called inside the handler: calling it during render reads refs.
  const handleClick = () => {
    contextSafe(hop)();
  };

  const hop = () => {
    if (reducedMotion || !rabbit.current) {
      goHome(true);

      return;
    }
    // fromTo + overwrite: a click mid-hop restarts from the baseline instead of stacking hops.
    gsap.fromTo(
      rabbit.current,
      { y: 0 },
      {
        y: FOOTER.hop.y,
        overwrite: true,
        duration: FOOTER.hop.durationS,
        yoyo: true,
        repeat: 1,
        ease: FOOTER.hop.ease,
        onComplete: () => {
          goHome(false);
        },
      },
    );
  };

  return (
    <Button
      ref={scope}
      type="button"
      variant="ghost"
      size="none"
      onClick={handleClick}
      className="items-end gap-3 rounded-lg p-1 text-white hover:bg-transparent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-matrix"
    >
      <Rabbit
        ref={rabbit}
        aria-hidden="true"
        className="size-12 drop-shadow-[0_0_10px_rgb(255_255_255/0.7)] md:size-16"
      />
      <span className="font-display text-2xl leading-none tracking-wide uppercase md:text-3xl">
        {profile.name}
      </span>
      <span className="sr-only">{`, ${FOOTER_LABELS.backToTop}`}</span>
    </Button>
  );
};
