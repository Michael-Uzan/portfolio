import type { SOCIAL_ICON } from './socialIcons.consts';

export type SocialIconName = (typeof SOCIAL_ICON)[keyof typeof SOCIAL_ICON];

export interface ContactLink {
  label: string;
  href: string;
  icon: SocialIconName;
  /** Opens in a new tab; mailto links stay in place. */
  external: boolean;
}
