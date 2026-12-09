import { generatePath } from 'react-router';
import { ROUTES } from './routes.consts';

export function projectPath(slug: string): string {
  return generatePath(ROUTES.project, { slug });
}
