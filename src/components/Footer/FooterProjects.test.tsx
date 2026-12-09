import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { aiProjects } from '@/content/projects.ai';
import { handProjects } from '@/content/projects.hand';
import { FooterNav } from './FooterNav';

const renderAt = (path: string): void => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <FooterNav />
    </MemoryRouter>,
  );
};

function projectList(): HTMLElement {
  const list = document.getElementById('footer-projects');
  if (!list) {
    throw new Error('no project list');
  }

  return list;
}

describe('FooterProjects', () => {
  it('keeps the Projects row a link to the section', () => {
    renderAt('/');

    expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/#projects');
  });

  it('lists every project page, AI ones first', () => {
    renderAt('/');

    const hrefs = within(projectList())
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'));
    expect(hrefs).toEqual(
      [...aiProjects, ...handProjects].map((project) => `/projects/${project.slug}`),
    );
  });

  it('the chevron opens and closes the list', () => {
    renderAt('/');
    const toggle = screen.getByRole('button', { name: /show projects/i });

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute('aria-controls', 'footer-projects');
    expect(projectList()).toHaveClass('invisible');

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(projectList()).toHaveClass('visible');

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('marks the project page you are on', () => {
    renderAt('/projects/hlid');

    const current = within(projectList()).getByRole('link', { current: 'page' });
    expect(current).toHaveAttribute('href', '/projects/hlid');
  });
});
