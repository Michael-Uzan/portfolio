import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CONTACT_EMAIL } from '@/consts/links.consts';
import { cn } from '@/lib/utils';
import {
  COPY_MESSAGE,
  COPY_STATUS,
  FOOTER_LABELS,
  LINKEDIN_HANDLE,
  LINKEDIN_HREF,
} from './footer.consts';
import { FOOTER_FOCUS_CLASS, FOOTER_LABEL_CLASS } from './footer.styles';
import { useCopyEmail } from './useCopyEmail';

export const FooterContact = () => {
  const { status, copy } = useCopyEmail();
  // A line break, if one is needed, goes after the @ rather than mid-word.
  const [emailUser, emailDomain] = CONTACT_EMAIL.split('@');
  const CopyIcon = status === COPY_STATUS.copied ? Check : Copy;

  return (
    <div className="flex min-w-0 flex-col gap-4 md:gap-6">
      <div>
        <h2 className={FOOTER_LABEL_CLASS}>{FOOTER_LABELS.email}</h2>
        <div className="mt-2 flex items-center gap-2">
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className={cn(
              'min-w-0 text-base text-white transition-colors hover:text-matrix-bright min-[380px]:text-lg md:text-xl',
              FOOTER_FOCUS_CLASS,
            )}
          >
            {emailUser}@
            <wbr />
            {emailDomain}
          </a>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={FOOTER_LABELS.copyEmail}
            onClick={copy}
            className="text-matrix hover:bg-matrix/15 hover:text-matrix-bright focus-visible:outline-2 focus-visible:outline-matrix"
          >
            <CopyIcon aria-hidden="true" />
          </Button>
        </div>
        <span
          role="status"
          aria-live="polite"
          className="block min-h-[1lh] font-terminal text-lg text-matrix"
        >
          {COPY_MESSAGE[status]}
        </span>
      </div>
      <div>
        <h2 className={FOOTER_LABEL_CLASS}>{FOOTER_LABELS.linkedin}</h2>
        <a
          href={LINKEDIN_HREF}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            'mt-2 inline-block text-lg text-white transition-colors hover:text-matrix-bright md:text-xl',
            FOOTER_FOCUS_CLASS,
          )}
        >
          {LINKEDIN_HANDLE}
        </a>
      </div>
    </div>
  );
};
