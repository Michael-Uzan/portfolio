import { ROUTES } from '@/routes/routes.consts';

/** `https://www.linkedin.com/in/name/` → `in/name`. */
export function linkedinHandle(href: string): string {
  return href.replace(/^https?:\/\/(www\.)?linkedin\.com\//, '').replace(/\/$/, '');
}

/** Home page + section hash, so the link still works from pages without the section (404). */
export function sectionLocation(id: string): { pathname: string; hash: string } {
  return { pathname: ROUTES.home, hash: id };
}
