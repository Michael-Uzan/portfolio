import type { ChoosePillContent } from '@/types/choosePill.types';

/**
 * Every line of the choose-a-pill section. Edit freely: the email drafts, the share message and the
 * terminal status lines all come from here. `\n` is a new line in an email body; `**…**` in a pill's
 * `line` shows those words in the pill's colour, and `\n` starts a new line there too.
 */
export const choosePill: ChoosePillContent = {
  intro: 'This is your last chance. After this, there is no turning back.',
  pills: {
    red: {
      name: 'Red pill',
      action: 'email me',
      line: 'You take the **red pill**:\nYou write to me, and we find out together how deep the rabbit hole goes.',
      command: '$ mail --compose',
    },
    blue: {
      name: 'Blue pill',
      action: 'share with a friend',
      line: "You take the **blue pill**:\nThe story doesn't end. You pass it to someone who should see it.",
      command: '$ share --peer',
    },
  },
  presetsLabel: 'What is it about?',
  presets: {
    role: {
      label: 'Full-time role',
      subject: 'Full-Stack & Agentic AI Opportunity — Michael Uzan',
      body: "Hi Michael,\n\nI saw your portfolio and I'd like to talk about a role on our team.\n\nRole:\nTeam / company:\nLocation / remote:\n\nWhen is a good time for a quick call?\n",
    },
    referral: {
      label: 'My team is hiring',
      subject: 'My team is hiring — intro?',
      body: 'Hey Michael,\n\nI came across your portfolio and my team has an opening that could fit you.\n\nCompany:\nRole:\nLink to the job:\n\nWant me to refer you or set up an intro?\n',
    },
    connect: {
      label: "Let's connect",
      subject: "Let's connect 👋",
      body: "Hi Michael,\n\nI came across your portfolio and liked what I saw. Let's connect!\n\nA bit about me:\nWhere to find me (LinkedIn / GitHub):\n\nTalk soon,\n",
    },
  },
  share: {
    title: 'Michael Uzan · Full-Stack & Agentic AI',
    messageLabel: 'Message to send:',
    message:
      'Check out this dev: Matrix rain, a white rabbit, and you shoot bugs to unlock his stack 😄',
  },
  actions: {
    openDraft: 'Open email draft',
    copyEmail: 'or copy the email',
    share: 'Share',
    copyMessage: 'Copy message',
    copyLink: 'or copy the link',
    qrLabel: 'QR code for the portfolio link',
    qrCaption: 'scan to open on your phone',
    panel: 'Your channel',
  },
  status: {
    emailCopied: '> email copied to clipboard',
    linkCopied: '> link copied to clipboard',
    messageCopied: '> message copied to clipboard',
    shared: '> shared. welcome to the real world.',
    draftOpened: '> follow the white rabbit.',
    failed: '> copy failed',
  },
};
