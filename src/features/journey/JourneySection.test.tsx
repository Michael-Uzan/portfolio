import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { JOURNEY_TEXT } from '@/consts/journey.consts';
import { journey } from '@/content/journey';
import { JourneySection } from './JourneySection';

function stationButtons() {
  return within(screen.getByRole('list', { name: 'Career milestones' })).getAllByRole('button');
}

// Test setup defaults to reduced motion: static route, no GSAP.
describe('JourneySection (reduced motion)', () => {
  it('renders the shell heading', () => {
    render(<JourneySection />);
    expect(
      screen.getByRole('heading', { level: 2, name: 'DECODE MY CAREER PATH' }),
    ).toBeInTheDocument();
    expect(screen.getByText('// my journey')).toBeInTheDocument();
  });

  it('has the trail rabbit in its eyebrow', () => {
    const { container } = render(<JourneySection />);
    expect(container.querySelector('.eyebrow-trail')).not.toBeNull();
  });

  it('is a labelled section tagged for the rain rabbit', () => {
    const { container } = render(<JourneySection />);
    const section = container.querySelector('section');

    expect(section).toHaveAttribute('id', 'journey');
    expect(section).toHaveAttribute('aria-labelledby', 'journey-title');
    expect(section).not.toHaveClass('isolate');
  });

  it('clips instead of hiding overflow so the docked card can stick', () => {
    const { container } = render(<JourneySection />);
    const section = container.querySelector('section');

    expect(section).toHaveClass('overflow-clip');
    expect(section).not.toHaveClass('overflow-hidden');
  });

  it('lists every station and shows the first one in the docked card', () => {
    const firstStation = journey[0];
    render(<JourneySection />);

    expect(stationButtons()).toHaveLength(journey.length);
    expect(stationButtons()[0]).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText(firstStation?.summary ?? '')).toBeInTheDocument();
  });

  it('selects a station on click', async () => {
    const user = userEvent.setup();
    const lastStation = journey.at(-1);
    render(<JourneySection />);
    const lastButton = stationButtons().at(-1);
    if (!lastButton || !lastStation) {
      throw new Error('journey content is empty');
    }

    await user.click(lastButton);

    expect(lastButton).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText(lastStation.summary)).toBeInTheDocument();
  });

  it('has one persistent live region that announces the clicked station', async () => {
    const user = userEvent.setup();
    const lastStation = journey.at(-1);
    const { container } = render(<JourneySection />);
    const regions = container.querySelectorAll('[aria-live]');
    const lastButton = stationButtons().at(-1);
    if (!lastButton || !lastStation) {
      throw new Error('journey content is empty');
    }

    expect(regions).toHaveLength(1);
    await user.click(lastButton);

    expect(container.querySelector('[aria-live]')).toBe(regions[0]);
    expect(regions[0]).toHaveTextContent(lastStation.summary);
  });

  it('shows the whole route as binary and the resting rabbit', () => {
    const { container } = render(<JourneySection />);
    const texts = Array.from(container.querySelectorAll('[data-binary]'));

    expect(texts.some((text) => text.textContent.length > 0)).toBe(true);
    expect(container.querySelector('[data-route-rabbit]')).toHaveStyle({ opacity: '1' });
  });

  it('has the ending node outside the station list, and its card on click', async () => {
    const user = userEvent.setup();
    render(<JourneySection />);

    expect(screen.queryByText(JOURNEY_TEXT.whatsNextReply)).toBeNull();
    await user.click(screen.getByRole('button', { name: new RegExp(JOURNEY_TEXT.whatsNextLabel) }));

    expect(stationButtons()).toHaveLength(journey.length);
    expect(screen.getByText(JOURNEY_TEXT.whatsNextCommand)).toBeInTheDocument();
    expect(screen.getByText(JOURNEY_TEXT.whatsNextReply)).toBeInTheDocument();
    expect(screen.getByText(JOURNEY_TEXT.whatsNextCommand).closest('[aria-live]')).toBeNull();
  });
});
