import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockMatchMedia } from '@/test/matchMedia';
import { scrollToSection } from '@/utils/scroll.utils';
import { FooterNav } from './FooterNav';

vi.mock('@/utils/scroll.utils', () => ({ scrollToSection: vi.fn() }));

function clickLink(name: string): boolean {
  // fireEvent returns false when a handler called preventDefault.
  return fireEvent.click(screen.getByRole('link', { name }));
}

describe('FooterNav', () => {
  afterEach(() => {
    document.getElementById('journey')?.remove();
    vi.mocked(scrollToSection).mockClear();
  });

  it('lists every section under the rabbit heading', () => {
    render(<FooterNav />, { wrapper: MemoryRouter });

    expect(screen.getByRole('heading', { name: /follow the rabbit/i })).toBeInTheDocument();
    const sectionHrefs = screen
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'))
      .filter((href) => href?.startsWith('/#'));
    expect(sectionHrefs).toEqual([
      '/#home',
      '/#projects',
      '/#about',
      '/#journey',
      '/#stack-invaders',
      '/#bullet-time',
      '/#choose-pill',
    ]);
  });

  it('scrolls smoothly to a section on the page', () => {
    const target = document.createElement('section');
    target.id = 'journey';
    document.body.append(target);
    mockMatchMedia([]);
    render(<FooterNav />, { wrapper: MemoryRouter });

    const notPrevented = clickLink('My journey');

    expect(scrollToSection).toHaveBeenCalledWith('journey', false);
    expect(notPrevented).toBe(false);
  });

  it('navigates home with the hash when the section is not on this page', () => {
    let location = '';
    const ShowLocation = () => {
      const current = useLocation();
      location = `${current.pathname}${current.hash}`;

      return null;
    };
    render(
      <MemoryRouter initialEntries={['/no-such-page']}>
        <FooterNav />
        <ShowLocation />
      </MemoryRouter>,
    );

    clickLink('My journey');

    expect(scrollToSection).not.toHaveBeenCalled();
    expect(location).toBe('/#journey');
  });
});
