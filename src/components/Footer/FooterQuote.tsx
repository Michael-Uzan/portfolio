import { useRef, useState } from 'react';
import { useDecodeText } from '@/components/TextEffects/useDecodeText';
import { Button } from '@/components/ui/button';
import { useInView } from '@/hooks/useInView';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';
import { FOOTER } from './footer.config';
import { FOOTER_QUOTE_ROWS, FOOTER_QUOTE_SENTENCES } from './footer.consts';
import { FOOTER_FOCUS_CLASS, FOOTER_QUOTE_CLASS } from './footer.styles';
import { QuoteLine } from './QuoteLine';
import { useSpoonBend } from './useSpoonBend';

/** Decodes out of the rain the first time it is seen; hover or tap bends it like the spoon. */
export const FooterQuote = () => {
  const ref = useRef<HTMLButtonElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const inView = useInView(ref);
  const [started, setStarted] = useState(false);
  if (inView && !started) {
    setStarted(true);
  }
  const frames = useDecodeText(
    FOOTER_QUOTE_SENTENCES.join('\n'),
    started && !reducedMotion,
    FOOTER.quote.stepMs,
  ).split('\n');
  const bend = useSpoonBend(ref);

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="none"
      className={cn(FOOTER_QUOTE_CLASS, FOOTER_FOCUS_CLASS)}
      onClick={(event) => {
        bend(event.currentTarget);
      }}
      onPointerEnter={(event) => {
        // A touch also "enters"; taps bend through click, so a scroll never triggers it.
        if (event.pointerType === 'mouse') {
          bend(event.currentTarget);
        }
      }}
    >
      <span className="sr-only">{FOOTER_QUOTE_SENTENCES.join(' ')}</span>
      <span aria-hidden="true" className={cn('block', !started && !reducedMotion && 'invisible')}>
        {FOOTER_QUOTE_ROWS.map((row) => (
          <span key={row[0]} className="flex flex-wrap gap-x-[1ch]">
            {row.map((sentence) => (
              <QuoteLine
                key={sentence}
                text={sentence}
                frame={frames[FOOTER_QUOTE_SENTENCES.indexOf(sentence)] ?? sentence}
              />
            ))}
          </span>
        ))}
      </span>
    </Button>
  );
};
