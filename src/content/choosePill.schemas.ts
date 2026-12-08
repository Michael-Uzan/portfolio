import { z } from 'zod';
import { markedText } from './markedText.schemas';

const text = z.string().trim().min(1);

/**
 * `name` and `action` form the pill button (two lines); `line` is the movie quote under it, where
 * `**…**` shows words in the pill's colour.
 */
const pillSchema = z.object({ name: text, action: text, line: markedText, command: text });

const presetSchema = z.object({ label: text, subject: text, body: text });

/** All text of the choose-a-pill section; edit `choosePill.ts` to change any of it. */
export const choosePillSchema = z.object({
  intro: text,
  pills: z.object({ red: pillSchema, blue: pillSchema }),
  presetsLabel: text,
  presets: z.object({ role: presetSchema, referral: presetSchema, connect: presetSchema }),
  share: z.object({ title: text, messageLabel: text, message: text }),
  actions: z.object({
    openDraft: text,
    copyEmail: text,
    share: text,
    copyMessage: text,
    copyLink: text,
    qrLabel: text,
    qrCaption: text,
    panel: text,
  }),
  status: z.object({
    emailCopied: text,
    linkCopied: text,
    messageCopied: text,
    shared: text,
    draftOpened: text,
    failed: text,
  }),
});
