import { useCallback, useRef, useState } from 'react';
import { TypedText } from '@/components/TextEffects/TypedText';
import { TerminalCursor } from '@/components/TerminalCursor';
import { ABOUT_MOTION } from '@/config/about.config';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { About } from '@/types/about.types';
import { useArrived } from '../useArrived';

/** Types itself out once per visit. An invisible copy holds the height, so the section never grows. */
type OffScreenLineProps = About['offScreen'] & { settled: boolean };

export const OffScreenLine = ({ label, text, settled }: OffScreenLineProps) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const arrived = useArrived(ref, settled);
  const reducedMotion = usePrefersReducedMotion();
  const [done, setDone] = useState(false);
  const typing = arrived && !reducedMotion && !done;
  const markDone = useCallback(() => {
    setDone(true);
  }, []);

  return (
    <p ref={ref} className="max-w-2xl text-center font-terminal text-xl leading-snug text-matrix">
      <span className="block text-white">{label}</span>
      <span className="relative block">
        {typing ? (
          <>
            <span aria-hidden="true" className="invisible">
              {text}
            </span>
            <span className="absolute inset-0">
              <TypedText text={text} play charMs={ABOUT_MOTION.typeCharMs} onDone={markDone} />
              <TerminalCursor />
            </span>
          </>
        ) : (
          text
        )}
      </span>
    </p>
  );
};
