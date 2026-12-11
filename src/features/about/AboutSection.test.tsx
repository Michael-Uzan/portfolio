import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SECTION_HEADINGS, SECTION_IDS } from '@/consts/sections.consts';
import { about } from '@/content/about';
import { AboutSection } from './AboutSection';

describe('AboutSection', () => {
  it('is a section named by its title', () => {
    render(<AboutSection />);

    expect(screen.getByRole('region', { name: SECTION_HEADINGS.about.title })).toHaveAttribute(
      'id',
      SECTION_IDS.about,
    );
  });

  it('shows one list item per card and the off-screen line', () => {
    render(<AboutSection />);

    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(
      about.cards.length,
    );
    expect(screen.getByText(about.offScreen.text)).toBeInTheDocument();
  });

  it('is read-only: no controls', () => {
    render(<AboutSection />);

    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('draws no decode curtain with reduced motion', () => {
    const { container } = render(<AboutSection />);

    expect(container.querySelector('[data-rain-decode]')).toBeNull();
  });
});
