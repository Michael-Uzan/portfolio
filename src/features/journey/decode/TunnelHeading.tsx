import type { Ref } from 'react';
import { SectionHeading } from '@/components/SectionShell';
import { SECTION_SHELLS } from '@/config/sectionShell.config';
import { TunnelTitle } from './TunnelTitle';

interface TunnelHeadingProps {
  lettersRef: Ref<HTMLSpanElement>;
}

/** Section heading on a soft black backing that hides the first segment and the rabbit under it. */
export const TunnelHeading = ({ lettersRef }: TunnelHeadingProps) => {
  const { heading, eyebrowRabbit } = SECTION_SHELLS.journey;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-6 z-10 flex justify-center">
      <div className="bg-[radial-gradient(closest-side,#000_70%,transparent)] px-10 py-6">
        <SectionHeading
          id={heading.id}
          eyebrow={heading.eyebrow}
          title={heading.title}
          rabbit={eyebrowRabbit}
          titleContent={<TunnelTitle text={heading.title} lettersRef={lettersRef} />}
        />
      </div>
    </div>
  );
};
