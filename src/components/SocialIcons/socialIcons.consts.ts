import { CONTACT_EMAIL, SOCIAL_LINKS } from '@/consts/links.consts';
import type { ContactLink } from './socialIcons.types';

export const SOCIAL_ICON = { linkedin: 'linkedin', email: 'email', github: 'github' } as const;

function socialHref(label: 'GitHub' | 'LinkedIn'): string {
  const link = SOCIAL_LINKS.find((social) => social.label === label);
  if (!link) {
    throw new Error(`missing social link: ${label}`);
  }

  return link.href;
}

/** Order follows the design: LinkedIn, email, GitHub. */
/** Shared by Home and the footer. */
export const CONTACT_LINKS: readonly ContactLink[] = [
  {
    label: 'LinkedIn',
    href: socialHref('LinkedIn'),
    icon: SOCIAL_ICON.linkedin,
    external: true,
  },
  { label: 'Email', href: `mailto:${CONTACT_EMAIL}`, icon: SOCIAL_ICON.email, external: false },
  { label: 'GitHub', href: socialHref('GitHub'), icon: SOCIAL_ICON.github, external: true },
];
