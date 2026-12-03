import { CONTACT_EMAIL, SOCIAL_LINKS } from '@/consts/links.consts';
import type { HomeLink } from './homeLinks.types';

export const HOME_LINK_ICON = { linkedin: 'linkedin', email: 'email', github: 'github' } as const;

function socialHref(label: 'GitHub' | 'LinkedIn'): string {
  const link = SOCIAL_LINKS.find((social) => social.label === label);
  if (!link) {
    throw new Error(`missing social link: ${label}`);
  }

  return link.href;
}

/** Order follows the design: LinkedIn, email, GitHub. */
export const HOME_LINKS: readonly HomeLink[] = [
  {
    label: 'LinkedIn',
    href: socialHref('LinkedIn'),
    icon: HOME_LINK_ICON.linkedin,
    external: true,
  },
  { label: 'Email', href: `mailto:${CONTACT_EMAIL}`, icon: HOME_LINK_ICON.email, external: false },
  { label: 'GitHub', href: socialHref('GitHub'), icon: HOME_LINK_ICON.github, external: true },
];
