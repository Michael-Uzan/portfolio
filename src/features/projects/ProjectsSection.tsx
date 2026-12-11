import { useRef } from 'react';
import { RainDecode } from '@/components/RainDecode';
import { SectionShell } from '@/components/SectionShell';
import { HOVER_QUERY } from '@/config/projects.config';
import { SECTION_DECODE_SCROLL } from '@/config/rainDecode.config';
import { SECTION_SHELLS } from '@/config/sectionShell.config';
import { CONSTELLATION_LAYOUT } from '@/consts/projects.consts';
import { useInView } from '@/hooks/useInView';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useProjectFocus } from './card/useProjectFocus';
import { Constellation } from './constellation/Constellation';
import { Intro } from './constellation/Intro';
import { motionState } from './projects.utils';
import { useStripSize } from './constellation/useStripSize';

export const ProjectsSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const { layout, strip } = useStripSize();
  // Hover opens only the side card: on the phone layout the card is a modal sheet, which a passing
  // mouse must not throw over the page, so there a click opens it.
  const hovers = useMediaQuery(HOVER_QUERY) && layout === CONSTELLATION_LAYOUT.desktop;
  const focus = useProjectFocus(hovers);
  const reducedMotion = usePrefersReducedMotion();
  const motion = motionState(reducedMotion, useInView(sectionRef));

  return (
    <SectionShell
      config={SECTION_SHELLS.projects}
      sectionRef={sectionRef}
      fadeRefs={[contentRef]}
      className="flex flex-col items-center px-4 pt-4 pb-10"
    >
      <div ref={contentRef} className="flex w-full flex-col items-center gap-6 pt-3">
        <Intro hovers={hovers} />
        <Constellation layout={layout} strip={strip} focus={focus} motion={motion} />
      </div>
      {!reducedMotion ? <RainDecode {...SECTION_DECODE_SCROLL} className="z-10" /> : null}
    </SectionShell>
  );
};
