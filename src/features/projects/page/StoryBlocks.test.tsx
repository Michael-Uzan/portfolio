import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { projects } from '@/content/projects/projects';
import { StoryBlocks } from './StoryBlocks';

describe('StoryBlocks', () => {
  it('renders two same-named features without a key warning', () => {
    const [project] = projects;
    if (!project) {
      throw new Error('no projects');
    }
    const [feature] = project.built.features;
    if (!feature) {
      throw new Error('no features');
    }
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const twins = { ...project, built: { ...project.built, features: [feature, feature] } };

    render(<StoryBlocks project={twins} />);

    expect(screen.getAllByText(feature.name)).toHaveLength(2);
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
