import { Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { choosePill } from '@/content/choosePill';
import { SITE_URL } from '@/consts/links.consts';
import { cn } from '@/lib/utils';
import { PILL, PILL_STATUS } from '../choosePill.consts';
import { PANEL_BUTTON, PILL_TONE } from '../choosePill.styles';
import type { PillStatus } from '../choosePill.types';
import { canNativeShare, shareOrCopy, shareStatus, shareText } from '../choosePill.utils';
import { LazyQrCode } from './LazyQrCode';

interface ShareActionsProps {
  onCopy: (text: string, done: PillStatus) => void;
  onShow: (done: PillStatus) => void;
}

/**
 * Blue pill: the message, one main action (the share sheet, or copy the message where there is none)
 * and copying the link as the quiet one. The QR code is for desktops: scan it to open on a phone.
 */
export const ShareActions = ({ onCopy, onShow }: ShareActionsProps) => {
  const { share, actions } = choosePill;
  const tone = PILL_TONE[PILL.blue];
  const message = shareText(share.message, SITE_URL);

  const handleShare = () => {
    void shareOrCopy({ title: share.title, text: share.message, url: SITE_URL }).then((result) => {
      const status = shareStatus(result);
      if (status) {
        onShow(status);
      }
    });
  };

  return (
    <div className="mt-4 flex gap-6 font-terminal">
      <div className="flex flex-1 flex-col gap-3">
        <div>
          <p className="text-lg text-white/70">{share.messageLabel}</p>
          {/* A chat bubble, so it reads as the text that gets sent. */}
          <p
            className={cn(
              'mt-1 rounded-lg rounded-bl-none border px-3 py-2 text-lg leading-snug text-white/90',
              tone.bubble,
            )}
          >
            {message}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button
            variant="ghost"
            size="none"
            onClick={handleShare}
            className={cn(PANEL_BUTTON.primary, tone.primary)}
          >
            {canNativeShare() ? actions.share : actions.copyMessage}
          </Button>
          <Button
            variant="ghost"
            size="none"
            onClick={() => {
              onCopy(SITE_URL, PILL_STATUS.linkCopied);
            }}
            className={cn(PANEL_BUTTON.quiet, tone.quiet)}
          >
            {actions.copyLink}
          </Button>
        </div>
      </div>
      <figure className="hidden flex-col items-center gap-2 self-center md:flex">
        {/* Same box as the code, so nothing shifts when it arrives. */}
        <Suspense fallback={<div className="size-24" aria-hidden="true" />}>
          <LazyQrCode label={actions.qrLabel} />
        </Suspense>
        <figcaption className="text-sm text-blue-300">{actions.qrCaption}</figcaption>
      </figure>
    </div>
  );
};
