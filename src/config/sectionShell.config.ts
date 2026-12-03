import type { SectionShellConfig } from '@/components/SectionShell/sectionShell.types';
import { BULLET_FADE } from '@/config/bulletTime.config';
import { STACK_FADE } from '@/config/stackInvaders.config';
import { EYEBROW_RABBIT, HEADING_PLACEMENT, RAIN_RABBIT } from '@/consts/rabbit.consts';
import { SECTION_HEADINGS, SECTION_IDS } from '@/consts/sections.consts';

/** One entry per content section; a new section adds one here. */
export const SECTION_SHELLS = {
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
    eyebrowRabbit: EYEBROW_RABBIT.hop,
    rainRabbit: RAIN_RABBIT.both,
    fade: STACK_FADE,
  },
} as const satisfies Record<string, SectionShellConfig>;
