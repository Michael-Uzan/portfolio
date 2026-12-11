import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HOVER_QUERY } from '@/config/projects.config';
import { mockMatchMedia } from '@/test/matchMedia';
import { ProjectsSection } from '../ProjectsSection';

const PHONE_WIDTH = 390;

// jsdom lays every box out at 0, which reads as "scrolled past" and fades the section out; the fade
// is not under test here.
vi.mock('@/hooks/useScrollFade', () => ({ useScrollFade: vi.fn() }));

const renderSection = () => {
  render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<ProjectsSection />} />
        <Route path="/projects/:slug" element={<p>project page</p>} />
      </Routes>
    </MemoryRouter>,
  );
};

function tile(name: string): HTMLElement {
  return screen.getByRole('button', { name: new RegExp(`^${name}`) });
}

/**
 * A modal sheet hides the rest of the page from assistive tech: the other tiles drop out of the tree.
 * Async because the sheet's code loads on the first tap.
 */
async function expectModal(name: string): Promise<void> {
  expect(await screen.findByRole('dialog', { name })).toBeVisible();
  expect(screen.queryByRole('button', { name: /^Duck Shop/ })).not.toBeInTheDocument();
}

describe('project card', () => {
  beforeEach(() => {
    mockMatchMedia([HOVER_QUERY]);
  });

  it('opens on hover with a mouse', () => {
    renderSection();
    fireEvent.pointerEnter(tile('HLID'));

    expect(screen.getByRole('dialog', { name: 'HLID' })).toBeVisible();
  });

  it('opens on tap on a touch screen at desktop width, and never on hover', () => {
    mockMatchMedia([]);
    renderSection();
    fireEvent.pointerEnter(tile('HLID'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(tile('HLID'));
    expect(screen.getByRole('dialog', { name: 'HLID' })).toBeVisible();
  });

  it('keyboard: focus opens, the card has a link, Esc closes and refocuses the tile', () => {
    renderSection();
    act(() => {
      tile('HLID').focus();
    });
    const dialog = screen.getByRole('dialog', { name: 'HLID' });
    expect(within(dialog).getByRole('link', { name: /more details/i })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(tile('HLID')).toHaveFocus();
  });

  it('keyboard: Tab from the focused tile moves into its card', async () => {
    const user = userEvent.setup();
    renderSection();
    act(() => {
      tile('Duck Shop').focus();
    });
    await user.tab();

    const dialog = screen.getByRole('dialog', { name: 'Duck Shop' });
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
  });

  it('Esc on a hover-opened card does not pull focus onto the tile', () => {
    renderSection();
    fireEvent.pointerEnter(tile('HLID'));
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body).toHaveFocus();
  });

  it('narrow window with a mouse: hover never opens the modal sheet, a click does', async () => {
    vi.stubGlobal('innerWidth', PHONE_WIDTH);
    renderSection();
    fireEvent.pointerEnter(tile('HLID'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(tile('HLID'));
    await expectModal('HLID');
  });

  it('phone: shows a bottom sheet dialog and returns focus on close', async () => {
    vi.stubGlobal('innerWidth', PHONE_WIDTH);
    mockMatchMedia([]);
    renderSection();
    fireEvent.click(tile('HLID'));
    await expectModal('HLID');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    // The drawer releases focus on a timer once it unmounts.
    await waitFor(() => {
      expect(tile('HLID')).toHaveFocus();
    });
  });

  it('phone: the Close button hands focus back to the tile', async () => {
    vi.stubGlobal('innerWidth', PHONE_WIDTH);
    mockMatchMedia([]);
    renderSection();
    fireEvent.click(tile('HLID'));

    await userEvent.click(await screen.findByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(tile('HLID')).toHaveFocus();
  });

  it('retired Trello clone has no Live link and shows the retired status', () => {
    renderSection();
    fireEvent.click(tile('Trello Clone'));
    const dialog = screen.getByRole('dialog', { name: 'Trello Clone' });

    expect(within(dialog).queryByRole('link', { name: 'Live' })).not.toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Live' })).toBeDisabled();
    expect(within(dialog).getByText('Server retired · screenshots & code remain')).toBeVisible();
  });

  it('shows the demo login on the AWS todo card', () => {
    renderSection();
    fireEvent.click(tile('AWS Todo'));

    expect(screen.getByText(/junior \/ 12345678/)).toBeVisible();
  });

  it('More details links to the project page', () => {
    renderSection();
    fireEvent.click(tile('HLID'));

    expect(screen.getByRole('link', { name: /more details/i })).toHaveAttribute(
      'href',
      '/projects/hlid',
    );
  });

  it('mouse: a click on the hovered tile opens the project page', () => {
    renderSection();
    fireEvent.pointerEnter(tile('HLID'));
    fireEvent.click(tile('HLID'));

    expect(screen.getByText('project page')).toBeInTheDocument();
  });

  it('touch at desktop width: the first tap opens the card, the second the project page', () => {
    mockMatchMedia([]);
    renderSection();
    fireEvent.click(tile('HLID'));
    expect(screen.getByRole('dialog', { name: 'HLID' })).toBeVisible();

    fireEvent.click(tile('HLID'));
    expect(screen.getByText('project page')).toBeInTheDocument();
  });
});
