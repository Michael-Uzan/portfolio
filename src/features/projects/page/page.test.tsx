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
    expect(screen.getByText('Every line typed by hand, 2021.')).toBeInTheDocument();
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

  it('orders the page: stack, what I built, era panel, diagram, details', async () => {
    await renderProject('hlid');
    const titles = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent);
    const order = ['Stack', 'What I built', 'HOW AI HELPED', 'How it works', 'Tools'].map((title) =>
      titles.indexOf(title),
    );

    expect(order.every((index) => index >= 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it('lists what I built as features', async () => {
    await renderProject('hlid');
    const built = screen.getByRole('heading', { level: 2, name: 'What I built' });
    const section = built.closest('section');
    if (!section) {
      throw new Error('no What I built section');
    }

    expect(within(section).getAllByRole('listitem').length).toBeGreaterThanOrEqual(4);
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
    await renderProject('pokedex');
    expect(within(highlights()).getByRole('button', { name: 'The Pokédex, dark' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('starts on the video and can always go back to it', async () => {
    await renderProject('trello-clone');
    expect(screen.getByLabelText('Trello Clone · demo video')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Back to the video/ })).not.toBeInTheDocument();

    fireEvent.click(within(highlights()).getByRole('button', { name: 'A board' }));
    expect(screen.queryByLabelText('Trello Clone · demo video')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Back to the video/ }));
    expect(screen.getByLabelText('Trello Clone · demo video')).toBeInTheDocument();
  });

  it('a second click on the shown screenshot goes back to the main media', async () => {
    await renderProject('memory-game');
    const tile = within(highlights()).getByRole('button', { name: 'You win' });

    fireEvent.click(tile);
    expect(tile).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(tile);
    expect(tile).toHaveAttribute('aria-pressed', 'false');
    expect(
      screen.queryByRole('button', { name: /Back to the main photo/ }),
    ).not.toBeInTheDocument();
  });

  it('has no back button when the main media is the screenshot shown', async () => {
    await renderProject('pokedex');

    expect(screen.queryByRole('button', { name: /Back to/ })).not.toBeInTheDocument();
  });

  it('the arrows step through the video and the four screenshots, round and round', async () => {
    await renderProject('trello-clone');
    const pressed = () =>
      within(highlights())
        .queryAllByRole('button')
        .find((tile) => tile.getAttribute('aria-pressed') === 'true')?.textContent ?? null;

    fireEvent.click(screen.getByRole('button', { name: 'Next photo' }));
    expect(pressed()).toBe('A board');
    fireEvent.click(screen.getByRole('button', { name: 'Previous photo' }));
    expect(screen.getByLabelText('Trello Clone · demo video')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Previous photo' }));
    expect(pressed()).toBe('The stats dashboard');
  });

  it('has no arrows when the tiles are all stats', async () => {
    await renderProject('hlid');

    expect(screen.queryByRole('button', { name: 'Next photo' })).not.toBeInTheDocument();
  });

  it('stat tiles are not buttons', async () => {
    await renderProject('hlid');

    expect(within(highlights()).queryByRole('button')).not.toBeInTheDocument();
  });
});
