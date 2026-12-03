import type { HOME_LINK_ICON } from './homeLinks.consts';

export type HomeLinkIcon = (typeof HOME_LINK_ICON)[keyof typeof HOME_LINK_ICON];

export interface HomeLink {
  label: string;
  href: string;
  icon: HomeLinkIcon;
  /** Opens in a new tab; mailto links stay in place. */
  external: boolean;
}
