import { describe, expect, it } from 'vitest';
import { projectPath, sectionLocation } from './routes.utils';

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
