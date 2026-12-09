import { generatePath } from 'react-router';
import { ROUTES } from './routes.consts';

export function projectPath(slug: string): string {
  return generatePath(ROUTES.project, { slug });
}

/** Home page + section hash, so the link still works from pages without the section (404, project pages). */
export function sectionLocation(id: string): { pathname: string; hash: string } {
  return { pathname: ROUTES.home, hash: id };
}
