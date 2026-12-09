import { SOCIAL_LINKS } from '@/consts/links.consts';
import { aiProjects } from '@/content/projects.ai';
import { handProjects } from '@/content/projects.hand';
import { SECTION_IDS } from '@/consts/sections.consts';
import type { FooterNavItem } from './footer.types';
import { linkedinHandle } from './footer.utils';

export const FOOTER_NAV_HEADING = 'Follow the rabbit';
export const FOOTER_NAV_HEADING_ID = 'footer-nav-title';

/** Short names for the footer; the sections' own titles are too long for a nav list. */
export const FOOTER_NAV: readonly FooterNavItem[] = [
  { label: 'Home', sectionId: SECTION_IDS.home },
  { label: 'About me', sectionId: SECTION_IDS.about },
  { label: 'My journey', sectionId: SECTION_IDS.journey },
  { label: 'Stack invaders', sectionId: SECTION_IDS.stackInvaders },
  { label: 'Projects', sectionId: SECTION_IDS.projects },
  { label: 'Bullet time', sectionId: SECTION_IDS.bulletTime },
  { label: 'Choose a pill', sectionId: SECTION_IDS.choosePill },
];

/** The Projects row's list of project pages: a disclosure on phones, always open on desktop. */
export const FOOTER_PROJECTS = {
  listId: 'footer-projects',
  toggle: 'Show projects',
} as const;

/** Footer order: built with AI first, then typed by hand. */
export const FOOTER_PROJECT_LIST = [...aiProjects, ...handProjects];

export const FOOTER_SOURCE_LINK = '> enter the git source';

export const FOOTER_SIGN_OFF = '> thank u for visiting... hope u escaped the matrix';
/** Stable array for the typewriter (it re-runs when its `lines` change). */
export const FOOTER_SIGN_OFF_LINES = [FOOTER_SIGN_OFF] as const;

export const FOOTER_LABELS = {
  email: 'Email',
  linkedin: 'LinkedIn',
  source: 'Matrix source',
  copyEmail: 'Copy email',
  backToTop: 'back to top',
  social: 'Social links',
} as const;

export const COPY_MESSAGE = {
  idle: '',
  copied: '> copied',
  failed: '> copy failed',
} as const;

export const LINKEDIN_HREF = SOCIAL_LINKS.find((link) => link.label === 'LinkedIn')?.href ?? '';

export const LINKEDIN_HANDLE = linkedinHandle(LINKEDIN_HREF);
