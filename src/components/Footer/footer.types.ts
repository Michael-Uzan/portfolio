import type { COPY_STATUS } from './footer.consts';

export interface FooterNavItem {
  label: string;
  sectionId: string;
}

export type CopyStatus = (typeof COPY_STATUS)[keyof typeof COPY_STATUS];
