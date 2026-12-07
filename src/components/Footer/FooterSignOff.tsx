import { useRef, useState } from 'react';
import { useTypewriter } from '@/components/Terminal/useTypewriter';
import { TerminalCursor } from '@/components/TerminalCursor';
import { useInView } from '@/hooks/useInView';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { FOOTER } from './footer.config';
import { FOOTER_SIGN_OFF, FOOTER_SIGN_OFF_LINES } from './footer.consts';

/** Types once, the first time it scrolls into view; leaving mid-line pauses it, never restarts it. */
export const FooterSignOff = () => {
  const ref = useRef<HTMLParagraphElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const inView = useInView(ref);
  const [started, setStarted] = useState(false);
  if (inView && !started) {
    setStarted(true);
  }
  const { lines } = useTypewriter(FOOTER_SIGN_OFF_LINES, FOOTER.signOff, started && !reducedMotion);
  const visible = reducedMotion ? FOOTER_SIGN_OFF : started ? (lines[0] ?? '') : '';

  return (
    <p ref={ref} className="font-terminal text-lg text-matrix md:text-xl">
      <span className="sr-only">{FOOTER_SIGN_OFF}</span>
      {/* The invisible full copy reserves the final size so typing never shifts the layout. */}
      <span aria-hidden="true" className="grid">
        <span className="invisible col-start-1 row-start-1">
          {FOOTER_SIGN_OFF}
          <TerminalCursor />
        </span>
        <span className="col-start-1 row-start-1">
          <span data-testid="sign-off-visible">{visible}</span>
          <TerminalCursor />
        </span>
      </span>
    </p>
  );
};
