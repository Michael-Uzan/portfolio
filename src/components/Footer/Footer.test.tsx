import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { profile } from '@/content/profile';
import { Footer } from './Footer';

describe('Footer', () => {
  it('holds the nav, the rabbit, contact and social links, and the copyright', () => {
    render(<Footer />, { wrapper: MemoryRouter });
    const footer = screen.getByRole('contentinfo');

    expect(footer).toContainElement(screen.getByRole('navigation', { name: /follow the rabbit/i }));
    expect(screen.getByRole('button', { name: /back to top/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy email' })).toBeInTheDocument();
    for (const label of ['LinkedIn', 'Email', 'GitHub']) {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument();
    }
    expect(footer).toHaveTextContent(profile.headline);
    expect(footer).toHaveTextContent(`© ${new Date().getFullYear()} ${profile.name}`);
  });
});
