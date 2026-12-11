import { Fragment, useRef } from 'react';
import { RainDecode } from '@/components/RainDecode';
import { SectionShell } from '@/components/SectionShell';
import { SECTION_DECODE_SCROLL } from '@/config/rainDecode.config';
import { SECTION_SHELLS } from '@/config/sectionShell.config';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { AboutContent } from './AboutContent';
import { useVisitCount } from './useVisitCount';
import './about.css';

/** "Who am I", uncovered by rain: only reading, plus the rabbit button to move on. */
export const AboutSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const visit = useVisitCount(sectionRef);

  return (
    <SectionShell config={SECTION_SHELLS.about} sectionRef={sectionRef} fadeRefs={[contentRef]}>
      <div
        ref={contentRef}
        className="mx-auto flex min-h-svh max-w-5xl flex-col items-center justify-center gap-8 px-5 py-10 md:gap-10"
      >
        <Fragment key={visit}>
          <AboutContent sectionRef={sectionRef} />
        </Fragment>
      </div>
      {!reducedMotion ? <RainDecode {...SECTION_DECODE_SCROLL} className="z-10" /> : null}
    </SectionShell>
  );
};
