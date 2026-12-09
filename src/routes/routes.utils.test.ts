import { describe, expect, it } from 'vitest';
import { projectPath, projectSlugOf, sectionLocation } from './routes.utils';

describe('projectPath', () => {
  it('builds the project page path', () => {
    expect(projectPath('hlid')).toBe('/projects/hlid');
  });
});

describe('sectionLocation', () => {
  it('links to the home page with the section hash', () => {
    expect(sectionLocation('journey')).toEqual({ pathname: '/', hash: 'journey' });
  });
});

describe('projectSlugOf', () => {
  it('reads the slug from a project page path', () => {
    expect(projectSlugOf('/projects/hlid')).toBe('hlid');
  });

  it('is null off a project page', () => {
    expect(projectSlugOf('/')).toBeNull();
    expect(projectSlugOf('/no-such-page')).toBeNull();
  });
});
