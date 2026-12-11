import { Button } from '@/components/ui/button';
import { choosePill } from '@/content/choosePill';
import { CONTACT_EMAIL } from '@/consts/links.consts';
import { cn } from '@/lib/utils';
import { MAIL_PRESET, PILL, PILL_STATUS } from '../choosePill.consts';
import { PANEL_BUTTON, PILL_TONE } from '../choosePill.styles';
import type { MailPreset, PillStatus } from '../choosePill.types';
import { buildMailto } from '../choosePill.utils';

interface MailActionsProps {
  preset: MailPreset;
  onPreset: (preset: MailPreset) => void;
  onCopy: (text: string, done: PillStatus) => void;
  onShow: (done: PillStatus) => void;
}

/** Red pill: pick what the email is about, then one main action (open the draft); copying the address is the quiet one. */
export const MailActions = ({ preset, onPreset, onCopy, onShow }: MailActionsProps) => {
  const { presets, presetsLabel, actions } = choosePill;
  const tone = PILL_TONE[PILL.red];
  const draft = presets[preset];

  return (
    <div className="mt-4 flex flex-col gap-3 font-terminal">
      <p id="choose-pill-presets" className="text-lg text-white/70">
        {presetsLabel}
      </p>
      <div role="group" aria-labelledby="choose-pill-presets" className="flex flex-wrap gap-2">
        {[MAIL_PRESET.role, MAIL_PRESET.referral, MAIL_PRESET.connect].map((option) => (
          <Button
            key={option}
            variant="ghost"
            size="none"
            aria-pressed={preset === option}
            onClick={() => {
              onPreset(option);
            }}
            className={cn(PANEL_BUTTON.toggle, tone.toggle)}
          >
            {presets[option].label}
          </Button>
        ))}
      </div>
      <p className="text-lg leading-snug text-white/80">subject: {draft.subject}</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button
          asChild
          variant="ghost"
          size="none"
          className={cn(PANEL_BUTTON.primary, tone.primary)}
        >
          <a
            href={buildMailto(CONTACT_EMAIL, draft.subject, draft.body)}
            onClick={() => {
              onShow(PILL_STATUS.draftOpened);
            }}
          >
            {actions.openDraft}
          </a>
        </Button>
        <Button
          variant="ghost"
          size="none"
          onClick={() => {
            onCopy(CONTACT_EMAIL, PILL_STATUS.emailCopied);
          }}
          className={cn(PANEL_BUTTON.quiet, tone.quiet)}
        >
          {actions.copyEmail}
        </Button>
      </div>
    </div>
  );
};
