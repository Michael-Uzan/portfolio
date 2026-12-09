import { describe, expect, it } from 'vitest';
import { projectPath } from './routes.utils';

describe('projectPath', () => {
  it('builds the project page path', () => {
    expect(projectPath('hlid')).toBe('/projects/hlid');
  });
});
