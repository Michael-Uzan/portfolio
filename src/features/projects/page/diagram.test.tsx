import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ProjectPage } from '@/pages/ProjectPage';
import { Diagram } from './Diagram';
import { projectBySlug } from './page.utils';

function project(slug: string) {
  const found = projectBySlug(slug);
  if (!found) {
    throw new Error(slug);
  }

  return found;
}

describe('Diagram', () => {
  it('draws the hlid actors in order with what each never does', () => {
    render(<Diagram project={project('hlid')} />);
    const nodes = within(screen.getByRole('list', { name: 'How it works' })).getAllByRole(
      'listitem',
    );

    expect(nodes.map((node) => within(node).getByRole('heading').textContent)).toEqual([
      'THE MODEL',
      'HLID',
      'THE REPO',
    ]);
    expect(within(nodes[0] as HTMLElement).getByText('never touches disk')).toBeInTheDocument();
    expect(within(nodes[1] as HTMLElement).getByText('never trusts the model')).toBeInTheDocument();
    expect(
      within(nodes[2] as HTMLElement).getByText('never written to or run'),
    ).toBeInTheDocument();
  });

  it('marks the node named after the project', () => {
    render(<Diagram project={project('hlid')} />);
    const nodes = screen.getAllByRole('listitem');

    expect(nodes.map((node) => node.dataset.self)).toEqual(['false', 'true', 'false']);
  });

  it('holds the binary links still under reduced motion', () => {
    const { container } = render(<Diagram project={project('hlid')} />);

    expect(container.querySelector('[data-motion]')).toHaveAttribute('data-motion', 'off');
  });

  it('is left out when a project has no diagram', () => {
    render(<Diagram project={project('duck-shop')} />);

    expect(screen.queryByRole('heading', { name: 'How it works' })).not.toBeInTheDocument();
  });

  it('sits on the hlid page', async () => {
    render(
      <MemoryRouter initialEntries={['/projects/hlid']}>
        <Routes>
          <Route path="/projects/:slug" element={<ProjectPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: 'How it works' })).toBeInTheDocument();
  });
});
