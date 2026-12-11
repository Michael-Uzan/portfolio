import { useRef, type RefObject } from 'react';
import { SectionHeading } from '@/components/SectionShell';
import { ABOUT_MOTION } from '@/config/about.config';
import { SECTION_SHELLS } from '@/config/sectionShell.config';
import { about } from '@/content/about';
import { useInView } from '@/hooks/useInView';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { AboutCard } from './AboutCard';
import { AboutIntro } from './AboutIntro';
import { OffScreenLine } from '../text/OffScreenLine';
import { StableDecode } from '../text/StableDecode';
import { useArrived } from '../useArrived';

interface AboutContentProps {
  sectionRef: RefObject<HTMLElement | null>;
}

/** Everything that animates. Remounting it replays the animations. */
export const AboutContent = ({ sectionRef }: AboutContentProps) => {
  const headingRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const settled = useInView(sectionRef, ABOUT_MOTION.settledRootMargin);
  const headingArrived = useArrived(headingRef, settled);
  const shell = SECTION_SHELLS.about;
  const decodeTitle = headingArrived && !reducedMotion;

  return (
    <>
      <div ref={headingRef}>
        <SectionHeading
          {...shell.heading}
          rabbit={shell.eyebrowRabbit}
          titleContent={<StableDecode text={shell.heading.title} play={decodeTitle} />}
        />
      </div>
      <AboutIntro paragraphs={about.paragraphs} settled={settled} />
      <ul className="grid w-full gap-4 md:grid-cols-3">
        {about.cards.map((card, index) => (
          <AboutCard key={card.id} card={card} index={index} settled={settled} />
        ))}
      </ul>
      <OffScreenLine {...about.offScreen} settled={settled} />
    </>
  );
};
