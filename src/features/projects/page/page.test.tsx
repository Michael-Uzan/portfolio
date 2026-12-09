import { fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { describe, expect, it } from 'vitest';
import { routes } from '@/routes/routes.config';

const renderProject = async (slug: string): Promise<void> => {
  const router = createMemoryRouter(routes, { initialEntries: [`/projects/${slug}`] });
  render(<RouterProvider router={router} />);
  await screen.findByRole('heading', { level: 1 }, { timeout: 5000 });
};

function highlights(): HTMLElement {
  return screen.getByRole('list', { name: 'Highlights' });
}

describe('project page', () => {
  it('shows the hlid stats with their labels', async () => {
    await renderProject('hlid');
    const list = within(highlights());

    expect(list.getByText('28 s', { selector: '.sr-only' })).toBeInTheDocument();
    expect(list.getByText('$0.11', { selector: '.sr-only' })).toBeInTheDocument();
    expect(list.getByText('10 of 12', { selector: '.sr-only' })).toBeInTheDocument();
    expect(
      list.getByText(
        'known vulnerabilities caught in OWASP NodeGoat, a test app built full of them',
      ),
    ).toBeInTheDocument();
    expect(list.getByText('0', { selector: '.sr-only' })).toBeInTheDocument();
  });

  it('shows the AI era panel on an AI project', async () => {
    await renderProject('hlid');

    expect(screen.getByRole('heading', { name: 'HOW AI HELPED' })).toBeInTheDocument();
    expect(screen.getByText('✦ // BUILT WITH AI')).toBeInTheDocument();
  });

  it('shows the hand-typed panel and no Live link on the retired Trello clone', async () => {
    await renderProject('trello-clone');

    expect(screen.getByRole('heading', { name: 'WHAT IT TAUGHT ME' })).toBeInTheDocument();
    expect(screen.getByText('Every line typed by hand, 2023.')).toBeInTheDocument();
    expect(screen.getByText('Server retired · screenshots & code remain')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Live' })).not.toBeInTheDocument();
  });

  it('links the code and the live app', async () => {
    await renderProject('pokedex');

    expect(screen.getByRole('link', { name: 'View code' })).toHaveAttribute(
      'href',
      expect.stringContaining('github.com'),
    );
    expect(screen.getByRole('link', { name: 'Live' })).toBeInTheDocument();
  });

  it('names the previous and next programs', async () => {
    await renderProject('hlid');
    const more = within(screen.getByRole('navigation', { name: 'More programs' }));

    expect(more.getByRole('link', { name: /lazy-apply/ })).toHaveAttribute(
      'href',
      '/projects/lazy-apply',
    );
    expect(more.getByRole('link', { name: /Duck Shop/ })).toHaveAttribute(
      'href',
      '/projects/duck-shop',
    );
  });

  it('lists the stack as chips', async () => {
    await renderProject('hlid');
    const stack = within(screen.getByRole('list', { name: 'Stack' }));

    expect(stack.getByText('TypeScript')).toBeInTheDocument();
    expect(stack.getAllByRole('listitem')).toHaveLength(4);
  });

  it('a screenshot tile shows its picture in the hero media', async () => {
    await renderProject('lazy-apply');
    const compose = within(highlights()).getByRole('button', { name: 'Compose: write the CV' });
    expect(compose).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(compose);

    expect(compose).toHaveAttribute('aria-pressed', 'true');
    const hero = screen.getByTestId('hero-media');
    expect(within(hero).getByText(/Compose: write the CV/)).toBeInTheDocument();
    expect(hero.querySelector('img')).toHaveAttribute(
      'src',
      compose.querySelector('img')?.getAttribute('src'),
    );
  });

  it('the shot already in the hero starts pressed', async () => {
    await renderProject('lazy-apply');
    expect(
      within(highlights()).getByRole('button', { name: 'Check: does this posting fit?' }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('stat tiles are not buttons', async () => {
    await renderProject('hlid');

    expect(within(highlights()).queryByRole('button')).not.toBeInTheDocument();
  });
});
