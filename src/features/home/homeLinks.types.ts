export type HomeLinkIcon = 'linkedin' | 'email' | 'github';

export interface HomeLink {
  label: string;
  href: string;
  icon: HomeLinkIcon;
  /** Opens in a new tab; mailto links stay in place. */
  external: boolean;
}
