import { render, screen } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { describe, expect, it } from 'vitest';
import { routes } from '@/routes/routes.config';

const renderProject = async (slug: string): Promise<void> => {
  const router = createMemoryRouter(routes, { initialEntries: [`/projects/${slug}`] });
  render(<RouterProvider router={router} />);
  await screen.findByRole('heading', { level: 1 }, { timeout: 5000 });
};

describe('team chip', () => {
  it('says nothing about a solo project', async () => {
    await renderProject('hlid');

    expect(screen.queryByText('Solo')).not.toBeInTheDocument();
  });

  it('marks a team project', async () => {
    await renderProject('trello-clone');

    expect(screen.getByText('Team')).toBeInTheDocument();
  });
});

describe('era panel', () => {
  it('shows how AI helped, then what it taught me, on an AI project', async () => {
    await renderProject('hlid');

    expect(screen.getByRole('heading', { level: 2, name: 'HOW AI HELPED' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: 'WHAT IT TAUGHT ME' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/A deterministic agent loop in Node/)).toBeInTheDocument();
  });

  it('labels a hand-typed project without the keyboard emoji', async () => {
    await renderProject('memory-game');

    expect(screen.getByText('// BUILT BEFORE AI')).toBeInTheDocument();
    expect(screen.getByText(/Why frameworks like React matter/)).toBeInTheDocument();
  });
});
