import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { projectBySlug } from './page.utils';
import { Gallery } from './Gallery';

const hlid = projectBySlug('hlid');

describe('Gallery', () => {
  it('renders nothing without extra screenshots', () => {
    if (!hlid) {
      throw new Error('hlid missing');
    }
    const { container } = render(
      <Gallery project={{ ...hlid, hero: { ...hlid.hero, gallery: [] } }} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('opens a larger view of a thumbnail on click', async () => {
    if (!hlid) {
      throw new Error('hlid missing');
    }
    render(
      <Gallery project={{ ...hlid, hero: { ...hlid.hero, gallery: ['a.webp', 'b.webp'] } }} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open screenshot 2' }));

    expect(await screen.findByRole('dialog', { name: 'HLID · 2' })).toBeInTheDocument();
  });
});
