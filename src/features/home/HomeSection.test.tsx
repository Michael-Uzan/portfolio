import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '@/consts/links.consts';
import { SECTION_IDS } from '@/consts/sections.consts';
import { profile } from '@/content/profile';
import { HomeSection } from './HomeSection';

describe('HomeSection', () => {
  it('renders the name as the page heading with the headline beneath', () => {
    render(<HomeSection />);

    expect(screen.getByRole('heading', { level: 1, name: profile.name })).toBeInTheDocument();
    expect(screen.getByText(profile.headline)).toBeInTheDocument();
  });

  it('carries the home id so the footer can scroll back to it', () => {
    const { container } = render(<HomeSection />);

    expect(container.querySelector('section')).toHaveAttribute('id', SECTION_IDS.home);
  });

  it('links to GitHub, LinkedIn and email in design order', () => {
    render(<HomeSection />);

    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('aria-label'))).toEqual([
      'LinkedIn',
      'Email',
      'GitHub',
    ]);
    const hrefOf = (label: string) =>
      screen.getByRole('link', { name: label }).getAttribute('href');
    expect(hrefOf('GitHub')).toBe(SOCIAL_LINKS.find((link) => link.label === 'GitHub')?.href);
    expect(hrefOf('LinkedIn')).toBe(SOCIAL_LINKS.find((link) => link.label === 'LinkedIn')?.href);
    expect(hrefOf('Email')).toBe(`mailto:${CONTACT_EMAIL}`);
  });

  it('opens external links safely in a new tab', () => {
    render(<HomeSection />);
    const github = screen.getByRole('link', { name: 'GitHub' });

    expect(github).toHaveAttribute('target', '_blank');
    expect(github).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByRole('link', { name: 'Email' })).not.toHaveAttribute('target');
  });

  it('shows the portrait with a text alternative', () => {
    render(<HomeSection />);

    expect(screen.getByRole('img', { name: new RegExp(profile.name) })).toBeInTheDocument();
  });

  it('includes the terminal message', () => {
    render(<HomeSection />);

    expect(screen.getByRole('region', { name: /message from the matrix/i })).toBeInTheDocument();
  });

  it('scrolls to the next section when the rabbit is clicked', async () => {
    const target = document.createElement('section');
    target.id = SECTION_IDS.bulletTime;
    const scrollIntoView = vi.fn();
    target.scrollIntoView = scrollIntoView;
    document.body.append(target);
    render(<HomeSection />);

    await userEvent.click(screen.getByRole('button', { name: /follow the white rabbit/i }));

    expect(scrollIntoView).toHaveBeenCalledOnce();
    target.remove();
  });
});
