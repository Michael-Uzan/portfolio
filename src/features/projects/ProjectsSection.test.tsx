import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { REDUCED_MOTION_QUERY } from '@/config/breakpoints.config';
import { PROJECT_STATUS } from '@/consts/projects.consts';
import { projects } from '@/content/projects/projects';
import { mockMatchMedia } from '@/test/matchMedia';
import { ProjectsSection } from './ProjectsSection';

const renderSection = () =>
  render(
    <MemoryRouter>
      <ProjectsSection />
    </MemoryRouter>,
  );

describe('ProjectsSection', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is uncovered by the rain curtain', () => {
    mockMatchMedia([]);
    const { container } = renderSection();

    expect(container.querySelector('[data-rain-decode]')).toBeInTheDocument();
  });

  it('has no rain curtain with reduced motion', () => {
    mockMatchMedia([REDUCED_MOTION_QUERY]);
    const { container } = renderSection();

    expect(container.querySelector('[data-rain-decode]')).not.toBeInTheDocument();
  });

  it('shows the section title as a level 2 heading', () => {
    renderSection();
    expect(
      screen.getByRole('heading', { level: 2, name: 'PICK A PROGRAM TO LOAD' }),
    ).toBeInTheDocument();
  });

  it('has one button per project, named by the project', () => {
    renderSection();
    projects.forEach((project) => {
      expect(
        screen.getByRole('button', { name: new RegExp(`^${project.name}`) }),
      ).toBeInTheDocument();
    });
    expect(screen.getAllByRole('button')).toHaveLength(projects.length);
  });

  it('shows the count and the year span in the hub, derived from content', () => {
    renderSection();
    const years = projects.map((project) => project.year);
    const hub = screen.getByTestId('projects-hub');

    expect(within(hub).getByText(String(projects.length))).toBeInTheDocument();
    expect(within(hub).getByText('PROJECTS')).toBeInTheDocument();
    expect(
      within(hub).getByText(`${Math.min(...years)} → ${Math.max(...years)}`),
    ).toBeInTheDocument();
  });

  it('shows the intro for a touch screen by default', () => {
    renderSection();
    expect(screen.getByText(/Tap one to load it\./)).toBeInTheDocument();
  });

  it('marks a retired project as signal lost', () => {
    renderSection();
    const retired = projects.filter((project) => project.status === PROJECT_STATUS.retired);

    expect(screen.getAllByText('SIGNAL LOST')).toHaveLength(retired.length);
  });
});
