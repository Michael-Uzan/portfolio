import { useRef, type ReactNode, type RefObject } from 'react';
import { HEADING_PLACEMENT } from '@/consts/rabbit.consts';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useScrollFade } from '@/hooks/useScrollFade';
import { cn } from '@/lib/utils';
import { SectionHeading } from './heading/SectionHeading';
import type { SectionShellConfig } from './sectionShell.types';

interface SectionShellProps {
  config: SectionShellConfig;
  sectionRef: RefObject<HTMLElement | null>;
  /** Layers that blur on scroll-out. Pass each one separately when a layer holds a -z-20 image. */
  fadeRefs: readonly RefObject<HTMLElement | null>[];
  className?: string;
  children: ReactNode;
}

/**
 * Shared frame of a content section: labelled `<section>`, heading with its eyebrow rabbit, scroll-out
 * fade to black, and the `data-rain-rabbit` tag the page rain reads. No `isolate`, no opaque background.
 */
export const SectionShell = ({
  config,
  sectionRef,
  fadeRefs,
  className,
  children,
}: SectionShellProps) => {
  const veilRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const shellHeading = config.headingPlacement === HEADING_PLACEMENT.shell;

  useScrollFade({
    sectionRef,
    contentRefs: fadeRefs,
    veilRef,
    enabled: !reducedMotion,
    config: config.fade,
  });

  return (
    <section
      ref={sectionRef}
      id={config.sectionId}
      aria-labelledby={config.heading.id}
      data-rain-rabbit={config.rainRabbit}
      className={cn('relative overflow-hidden', className)}
    >
      {shellHeading ? (
        <SectionHeading
          {...config.heading}
          rabbit={config.eyebrowRabbit}
          titleSplit={config.titleSplit}
        />
      ) : null}
      {children}
      <div
        ref={veilRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-black opacity-0"
      />
    </section>
  );
};
