import { describe, expect, it } from 'vitest';
import type { Project } from '@/types/projects.types';
import { projects } from './projects';
import { projectsSchema } from './projects.schemas';
import {
  ERA_PANEL_KIND,
  PLACEHOLDER_IMAGE,
  PLACEHOLDER_MARK,
  PROJECT_ERA,
  PROJECT_STATUS,
} from '@/consts/projects.consts';

const SLUGS = [
  'duck-shop',
  'memory-game',
  'aws-todo',
  'trello-clone',
  'pokedex',
  'portfolio',
  'lazy-apply',
  'hlid',
];

function firstProject(): Project {
  const [first] = projects;
  if (!first) {
    throw new Error('no projects');
  }

  return first;
}

describe('projects content', () => {
  it('passes the projects schema', () => {
    expect(projectsSchema.safeParse(projects).error?.issues).toBeUndefined();
  });

  it('holds exactly the 8 projects in order', () => {
    expect(projects.map((project) => project.slug)).toEqual(SLUGS);
  });

  it('has unique slugs', () => {
    expect(new Set(projects.map((project) => project.slug)).size).toBe(projects.length);
  });

  it('has years in ascending order', () => {
    const years = projects.map((project) => project.year);
    expect(years).toEqual([...years].sort((a, b) => a - b));
  });

  it('retired projects have no live link', () => {
    const retired = projects.filter((project) => project.status === PROJECT_STATUS.retired);
    expect(retired.length).toBeGreaterThan(0);
    expect(retired.every((project) => project.liveUrl === undefined)).toBe(true);
  });

  it('era panel matches era', () => {
    projects.forEach((project) => {
      expect(project.era === PROJECT_ERA.ai).toBe(project.eraPanel.kind === ERA_PANEL_KIND.ai);
    });
  });

  it('rejects a third proof point', () => {
    const first = firstProject();
    const broken = [{ ...first, proofPoints: ['a', 'b', 'c'] }];
    expect(projectsSchema.safeParse(broken).success).toBe(false);
  });

  it('rejects a project without exactly four highlights', () => {
    const first = firstProject();
    const broken = [{ ...first, highlights: first.highlights.slice(0, 3) }];
    expect(projectsSchema.safeParse(broken).success).toBe(false);
  });

  describe.runIf(process.env.CI)('release content', () => {
    it('has no placeholder text or images left', () => {
      const text = JSON.stringify(projects);
      expect(text).not.toContain(PLACEHOLDER_MARK);
      expect(text).not.toContain(PLACEHOLDER_IMAGE);
    });
  });
});
