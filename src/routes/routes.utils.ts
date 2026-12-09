import { generatePath, matchPath } from 'react-router';
import { ROUTES } from './routes.consts';

export function projectPath(slug: string): string {
  return generatePath(ROUTES.project, { slug });
}

/** The project slug when the path is a project page, else null. */
export function projectSlugOf(pathname: string): string | null {
  return matchPath(ROUTES.project, pathname)?.params.slug ?? null;
}

/** Home page + section hash, so the link still works from pages without the section (404, project pages). */
export function sectionLocation(id: string): { pathname: string; hash: string } {
  return { pathname: ROUTES.home, hash: id };
}
