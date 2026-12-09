import type { MouseEvent } from 'react';
import { Link } from 'react-router';
import { SECTION_IDS } from '@/consts/sections.consts';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';
import { sectionLocation } from '@/routes/routes.utils';
import { scrollToSection } from '@/utils/scroll.utils';
import { FOOTER_NAV, FOOTER_NAV_HEADING, FOOTER_NAV_HEADING_ID } from './footer.consts';
import type { FooterNavItem } from './footer.types';
import { FOOTER_FOCUS_CLASS, FOOTER_LABEL_CLASS, FOOTER_NAV_LINK_CLASS } from './footer.styles';
import { FooterProjects } from './FooterProjects';

export const FooterNav = () => {
  const reducedMotion = usePrefersReducedMotion();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    // Not on this page (404, project page): the Link navigates home in-app and the router scrolls to the hash.
    if (!document.getElementById(sectionId)) {
      return;
    }
    event.preventDefault();
    scrollToSection(sectionId, reducedMotion);
  };

  const renderSectionLink = (item: FooterNavItem) => (
    <Link
      to={sectionLocation(item.sectionId)}
      onClick={(event) => {
        handleClick(event, item.sectionId);
      }}
      className={cn(FOOTER_NAV_LINK_CLASS, FOOTER_FOCUS_CLASS)}
    >
      {item.label}
    </Link>
  );

  return (
    <nav aria-labelledby={FOOTER_NAV_HEADING_ID}>
      <h2 id={FOOTER_NAV_HEADING_ID} className={FOOTER_LABEL_CLASS}>
        {FOOTER_NAV_HEADING}
      </h2>
      <ul className="mt-3 md:mt-4 md:space-y-2">
        {FOOTER_NAV.map((item) => (
          <li key={item.sectionId} className="border-b border-matrix/20 md:border-none">
            {item.sectionId === SECTION_IDS.projects ? (
              <FooterProjects>{renderSectionLink(item)}</FooterProjects>
            ) : (
              renderSectionLink(item)
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
};
