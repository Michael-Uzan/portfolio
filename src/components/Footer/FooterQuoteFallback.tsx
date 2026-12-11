import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { FOOTER_QUOTE_ROWS } from './footer.consts';
import { FOOTER_QUOTE_CLASS } from './footer.styles';
import { QuoteLine } from './QuoteLine';

/**
 * Holds the quote's exact space while it loads. A footer that grows under the reader moves
 * the scroll position, which cancels a running glide to a section.
 */
export const FooterQuoteFallback = () => {
  return (
    <Button
      variant="ghost"
      size="none"
      className={cn(FOOTER_QUOTE_CLASS, 'invisible')}
      tabIndex={-1}
      aria-hidden="true"
    >
      <span className="block">
        {FOOTER_QUOTE_ROWS.map((row) => (
          <span key={row[0]} className="flex flex-wrap gap-x-[1ch]">
            {row.map((sentence) => (
              <QuoteLine key={sentence} text={sentence} frame={sentence} />
            ))}
          </span>
        ))}
      </span>
    </Button>
  );
};
