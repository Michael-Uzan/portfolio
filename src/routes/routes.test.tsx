import { render, screen } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { describe, expect, it } from 'vitest';
import { routes } from './routes.config';

const renderAt = (path: string) => {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
};

describe('routes', () => {
  // Journey hidden on the home page until it is reworked (TODO)
  it.skip('renders the home and journey sections', async () => {
    renderAt('/');
    // The home page is lazy-loaded; a cold run (CI) can take over the default 1s to import it.
    expect(
      await screen.findByRole('heading', { level: 2, name: /my evolution/i }, { timeout: 5000 }),
    ).toBeInTheDocument();
  });

  it('renders a project page with its top bar and title', async () => {
    renderAt('/projects/hlid');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'HLID' }, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '← Back to projects' })).toBeInTheDocument();
    expect(screen.getByText('program 8 / 8')).toBeInTheDocument();
    expect(document.title.toLowerCase()).toContain('hlid');
  });

  it('renders the not-found page for an unknown project', async () => {
    renderAt('/projects/nope');
    expect(
      await screen.findByRole('heading', { level: 1, name: '404' }, { timeout: 5000 }),
    ).toBeInTheDocument();
  });

  it('renders the not-found page for unknown paths', async () => {
    renderAt('/no-such-page');
    expect(await screen.findByRole('heading', { level: 1, name: '404' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to the journey/i })).toHaveAttribute('href', '/');
  });
});
