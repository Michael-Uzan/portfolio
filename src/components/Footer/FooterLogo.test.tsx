import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { SECTION_IDS } from '@/consts/sections.consts';
import { profile } from '@/content/profile';
import { scrollToSection } from '@/utils/scroll.utils';
import { FooterLogo } from './FooterLogo';

vi.mock('@/utils/scroll.utils', () => ({ scrollToSection: vi.fn() }));

describe('FooterLogo', () => {
  it('is a back-to-top button with the rabbit and the name', () => {
    render(<FooterLogo />, { wrapper: MemoryRouter });

    // The visible name must be part of the accessible name (axe label-content-name-mismatch).
    expect(
      screen.getByRole('button', { name: `${profile.name}, back to top` }),
    ).toBeInTheDocument();
  });

  it('jumps straight home with reduced motion', () => {
    const home = document.createElement('section');
    home.id = SECTION_IDS.home;
    document.body.append(home);
    render(<FooterLogo />, { wrapper: MemoryRouter });

    fireEvent.click(screen.getByRole('button', { name: /back to top/i }));

    expect(scrollToSection).toHaveBeenCalledWith(SECTION_IDS.home, true);
    home.remove();
  });
});
