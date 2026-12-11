import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { STATION_LAYOUT } from '@/config/journey.config';
import { TYPING } from '@/config/textEffects.config';
import { journey } from '@/content/journey';
import { buildRoute } from '../route/buildRoute';
import { StationAnnouncer } from './StationAnnouncer';
import { StationCard } from './StationCard';
import { StationList } from './StationList';

const route = buildRoute({ slots: STATION_LAYOUT, viewportWidth: 1024 });
const firstStation = journey[0];
if (!firstStation) {
  throw new Error('journey content is empty');
}

describe('StationList', () => {
  it('renders every station as a button and reports clicks', async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(
      <StationList route={route} isDesktop activeIndex={0} animate={false} onSelect={onSelect} />,
    );
    const buttons = within(screen.getByRole('list', { name: 'Career milestones' })).getAllByRole(
      'button',
    );

    expect(buttons).toHaveLength(journey.length);
    expect(buttons[0]).toHaveAttribute('aria-current', 'step');

    await user.click(buttons[3] as HTMLElement);
    expect(onSelect).toHaveBeenCalledWith(3);
  });
});

describe('StationCard', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('is a visual terminal card with the summary, not a live region', () => {
    render(<StationCard station={firstStation} play={false} />);

    expect(screen.getByText(`$ cat ${firstStation.id}.log`)).toBeInTheDocument();
    expect(screen.getByText(firstStation.summary)).toBeInTheDocument();
    expect(screen.getByText(firstStation.summary).closest('[aria-live]')).toBeNull();
  });

  it('types the summary when playing', () => {
    vi.useFakeTimers();
    const { container } = render(<StationCard station={firstStation} play />);

    expect(container.querySelector('.sr-only')).toHaveTextContent(firstStation.summary);
    act(() => {
      vi.advanceTimersByTime(TYPING.charMs * Array.from(firstStation.summary).length);
    });
    expect(container.querySelector('.sr-only')).toBeNull();
  });
});

describe('station with a product', () => {
  const station = journey.find((item) => item.product);
  const product = station?.product;
  if (!station || !product) {
    throw new Error('journey content has no station with a product');
  }

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the product subtitle and its summary', () => {
    render(<StationCard station={station} play={false} />);

    expect(screen.getByText(station.summary)).toBeInTheDocument();
    expect(screen.getByText(product.name, { exact: false })).toBeInTheDocument();
    expect(screen.getByText(product.summary)).toBeInTheDocument();
  });

  it('reveals the product only after the summary is typed', () => {
    vi.useFakeTimers();
    render(<StationCard station={station} play />);

    expect(screen.queryByText(product.name, { exact: false })).toBeNull();
    act(() => {
      vi.advanceTimersByTime(TYPING.charMs * Array.from(station.summary).length);
    });
    expect(screen.getByText(product.name, { exact: false })).toBeInTheDocument();
  });

  it('announces the product too', () => {
    const { container } = render(<StationAnnouncer station={station} />);
    const region = container.querySelector('[aria-live]');

    expect(region).toHaveTextContent(product.name);
    expect(region).toHaveTextContent(product.summary);
  });
});

describe('StationAnnouncer', () => {
  it('is an empty polite live region without a station', () => {
    const { container } = render(<StationAnnouncer station={undefined} />);
    const region = container.querySelector('[aria-live="polite"]');

    expect(region).toHaveAttribute('aria-atomic', 'true');
    expect(region?.textContent).toBe('');
  });

  it('keeps the same element and swaps in the next station text', () => {
    const { container, rerender } = render(<StationAnnouncer station={firstStation} />);
    const region = container.querySelector('[aria-live]');
    expect(region).toHaveTextContent(firstStation.summary);

    rerender(<StationAnnouncer station={undefined} />);
    expect(container.querySelector('[aria-live]')).toBe(region);
    expect(region?.textContent).toBe('');
  });
});

describe('encrypted stations', () => {
  const lastIndex = journey.length - 1;
  const lastStation = journey[lastIndex];

  const listButtons = (animate: boolean) => {
    const { container } = render(
      <StationList route={route} isDesktop activeIndex={0} animate={animate} onSelect={vi.fn()} />,
    );

    return { container, buttons: screen.getAllByRole('button') };
  };

  it('keeps unreached stations as frozen glyphs but names them in full', () => {
    const { buttons } = listButtons(true);
    const last = buttons[lastIndex] as HTMLElement;

    expect(last).toHaveAccessibleName(new RegExp(lastStation?.title ?? ''));
    expect(last.querySelector('[aria-hidden="true"][data-encrypted]')).not.toBeNull();
    expect(buttons[0]).toHaveTextContent(firstStation.title);
    expect(buttons[0]?.querySelector('[data-encrypted]')).toBeNull();
  });

  it('shows real text and no glyphs with reduced motion', () => {
    const { container } = listButtons(false);

    expect(container.querySelector('[data-encrypted]')).toBeNull();
    expect(screen.getByText(lastStation?.title ?? '')).toBeInTheDocument();
  });
});
