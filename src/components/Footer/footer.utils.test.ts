import { describe, expect, it } from 'vitest';
import { SOCIAL_LINKS } from '@/consts/links.consts';
import { SECTION_IDS } from '@/consts/sections.consts';
import { FOOTER_NAV, FOOTER_PROFILES } from './footer.consts';
import { linkedinHandle } from './footer.utils';

const LINKEDIN_HREF = SOCIAL_LINKS.find((link) => link.label === 'LinkedIn')?.href ?? '';
const MAX_LABEL_WORDS = 3;

describe('linkedinHandle', () => {
  it('turns the profile url into a short in/ handle', () => {
    expect(linkedinHandle(LINKEDIN_HREF)).toBe('in/michael-uzan-dev');
    expect(FOOTER_PROFILES.map((link) => link.handle)).toEqual([
      'in/michael-uzan-dev',
      'github.com/Michael-Uzan',
    ]);
  });

  it('ignores a trailing slash', () => {
    expect(linkedinHandle(`${LINKEDIN_HREF}/`)).toBe('in/michael-uzan-dev');
  });
});

describe('footer nav', () => {
  it('lists every section in page order with short labels', () => {
    expect(FOOTER_NAV.map((item) => item.sectionId)).toEqual([
      SECTION_IDS.home,
      SECTION_IDS.projects,
      SECTION_IDS.about,
      SECTION_IDS.journey,
      SECTION_IDS.stackInvaders,
      SECTION_IDS.bulletTime,
      SECTION_IDS.choosePill,
    ]);
    for (const item of FOOTER_NAV) {
      expect(item.label.split(' ').length).toBeLessThanOrEqual(MAX_LABEL_WORDS);
    }
  });
});
