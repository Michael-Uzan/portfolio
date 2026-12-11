import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { COPY_STATUS } from '@/consts/copy.consts';
import { CONTACT_EMAIL, REPO_URL } from '@/consts/links.consts';
import { useCopyStatus } from '@/hooks/useCopyStatus';
import { cn } from '@/lib/utils';
import { COPY_MESSAGE, FOOTER_LABELS, FOOTER_PROFILES, FOOTER_SOURCE_LINK } from './footer.consts';
import { FOOTER_FOCUS_CLASS, FOOTER_LABEL_CLASS } from './footer.styles';

export const FooterContact = () => {
  const { status, copy } = useCopyStatus();
  // A line break, if one is needed, goes after the @ rather than mid-word.
  const [emailUser, emailDomain] = CONTACT_EMAIL.split('@');
  const CopyIcon = status === COPY_STATUS.copied ? Check : Copy;

  return (
    <div className="flex min-w-0 flex-col gap-8">
      <div className="relative">
        <h2 className={FOOTER_LABEL_CLASS}>{FOOTER_LABELS.email}</h2>
        <div className="mt-2 flex items-center gap-2">
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className={cn(
              'min-w-0 text-base text-white transition-colors hover:text-matrix min-[380px]:text-lg md:text-xl',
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
            onClick={() => {
              copy(CONTACT_EMAIL);
            }}
            className="-my-1.5 text-matrix hover:bg-matrix/15 hover:text-matrix focus-visible:outline-2 focus-visible:outline-matrix"
          >
            <CopyIcon aria-hidden="true" />
          </Button>
        </div>
        {/* Out of flow, in the gap below: an empty message must not widen that gap. */}
        <span
          role="status"
          aria-live="polite"
          className="absolute top-full left-0 font-terminal text-lg text-matrix"
        >
          {COPY_MESSAGE[status]}
        </span>
      </div>
      {FOOTER_PROFILES.map((profileLink) => (
        <div key={profileLink.label}>
          <h2 className={FOOTER_LABEL_CLASS}>{profileLink.label}</h2>
          <a
            href={profileLink.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'mt-2 flex w-fit text-lg text-white transition-colors hover:text-matrix md:text-xl',
              FOOTER_FOCUS_CLASS,
            )}
          >
            {profileLink.handle}
          </a>
        </div>
      ))}
      <div>
        <h2 className={FOOTER_LABEL_CLASS}>{FOOTER_LABELS.source}</h2>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            'mt-2 flex w-fit items-center gap-1 font-terminal text-xl whitespace-nowrap text-white transition-colors hover:text-matrix',
            FOOTER_FOCUS_CLASS,
          )}
        >
          {FOOTER_SOURCE_LINK}
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </a>
      </div>
    </div>
  );
};
