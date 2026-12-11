import type { SectionShellConfig } from '@/components/SectionShell/sectionShell.types';
import { ABOUT_FADE } from '@/config/about.config';
import { BULLET_FADE } from '@/config/bulletTime.config';
import { CHOOSE_FADE, CHOOSE_TITLE_SPLIT } from '@/config/choosePill.config';
import { JOURNEY_FADE } from '@/config/journey.config';
import { PROJECTS_FADE } from '@/config/projects.config';
import { STACK_FADE } from '@/config/stackInvaders.config';
import { EYEBROW_RABBIT, HEADING_PLACEMENT, RAIN_RABBIT } from '@/consts/rabbit.consts';
import { SECTION_HEADINGS, SECTION_IDS } from '@/consts/sections.consts';

/** One entry per content section; a new section adds one here. */
export const SECTION_SHELLS = {
  about: {
    sectionId: SECTION_IDS.about,
    heading: SECTION_HEADINGS.about,
    // About decodes its title itself, so it places the heading.
    headingPlacement: HEADING_PLACEMENT.section,
    eyebrowRabbit: EYEBROW_RABBIT.decode,
    rainRabbit: RAIN_RABBIT.both,
    fade: ABOUT_FADE,
  },
  bulletTime: {
    sectionId: SECTION_IDS.bulletTime,
    heading: SECTION_HEADINGS.bulletTime,
    // Bullet Time fades its heading in with the bullets, so it places the heading itself.
    headingPlacement: HEADING_PLACEMENT.section,
    eyebrowRabbit: EYEBROW_RABBIT.peek,
    rainRabbit: RAIN_RABBIT.both,
    fade: BULLET_FADE,
  },
  stackInvaders: {
    sectionId: SECTION_IDS.stackInvaders,
    heading: SECTION_HEADINGS.stackInvaders,
    headingPlacement: HEADING_PLACEMENT.shell,
    eyebrowRabbit: EYEBROW_RABBIT.zap,
    rainRabbit: RAIN_RABBIT.both,
    fade: STACK_FADE,
  },
  projects: {
    sectionId: SECTION_IDS.projects,
    heading: SECTION_HEADINGS.projects,
    headingPlacement: HEADING_PLACEMENT.shell,
    eyebrowRabbit: EYEBROW_RABBIT.hop,
    rainRabbit: RAIN_RABBIT.both,
    fade: PROJECTS_FADE,
  },
  journey: {
    sectionId: SECTION_IDS.journey,
    heading: SECTION_HEADINGS.journey,
    // Journey draws its heading over the route so the rabbit can tunnel under it.
    headingPlacement: HEADING_PLACEMENT.section,
    eyebrowRabbit: EYEBROW_RABBIT.trail,
    rainRabbit: RAIN_RABBIT.both,
    fade: JOURNEY_FADE,
  },
  choosePill: {
    sectionId: SECTION_IDS.choosePill,
    heading: SECTION_HEADINGS.choosePill,
    headingPlacement: HEADING_PLACEMENT.shell,
    eyebrowRabbit: EYEBROW_RABBIT.choose,
    rainRabbit: RAIN_RABBIT.both,
    fade: CHOOSE_FADE,
    titleSplit: CHOOSE_TITLE_SPLIT,
  },
} as const satisfies Record<string, SectionShellConfig>;
