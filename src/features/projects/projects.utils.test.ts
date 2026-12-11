import { describe, expect, it } from 'vitest';
import { projectBySlug } from './page/page.utils';
import { statusLine } from './projects.utils';
import type { Project } from '@/types/projects.types';

function projectNamed(slug: string): Project {
  const project = projectBySlug(slug);
  if (!project) {
    throw new Error(slug);
  }

  return project;
}

describe('statusLine', () => {
  it('says the server is retired for a retired project', () => {
    expect(statusLine(projectNamed('trello-clone'))).toBe(
      'Server retired · screenshots & code remain',
    );
  });

  it("says you're on it for this site", () => {
    expect(statusLine(projectNamed('portfolio'))).toBe("You're on it");
  });
});
