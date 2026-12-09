import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { STATION_LAYOUT } from '@/config/journey.config';
import { buildRoute } from '../route/buildRoute';
import { binaryDigits } from '@/utils/binary.utils';
import { RouteLines } from './RouteLines';
import { RouteRabbit } from './RouteRabbit';

const route = buildRoute({ slots: STATION_LAYOUT, viewportWidth: 1024 });

describe('RouteLines', () => {
  it('is decoration only, one dash + binary per segment', () => {
    const { container } = render(<RouteLines route={route} fullyVisited={false} />);

    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('[data-dash]')).toHaveLength(route.segments.length);
    expect(container.querySelectorAll('[data-binary]')).toHaveLength(route.segments.length);
  });

  it('starts with no binary', () => {
    const { container } = render(<RouteLines route={route} fullyVisited={false} />);

    container.querySelectorAll('[data-binary]').forEach((text) => {
      expect(text.textContent).toBe('');
    });
  });

  it('shows every segment as binary when fully visited', () => {
    const { container } = render(<RouteLines route={route} fullyVisited />);
    const texts = Array.from(container.querySelectorAll('[data-binary]'));

    texts.forEach((text, index) => {
      expect(text.textContent).toBe(binaryDigits(route.segments[index]?.digits ?? 0));
    });
  });
});

describe('RouteRabbit', () => {
  it('stays hidden until the scroll frame moves it', () => {
    const { container } = render(<RouteRabbit rabbitRef={null} restAt={null} />);

    expect(container.querySelector('[data-route-rabbit]')).toHaveStyle({ opacity: '0' });
  });

  it('rests visibly at the given point', () => {
    const { container } = render(<RouteRabbit rabbitRef={null} restAt={route.end} />);

    expect(container.querySelector('[data-route-rabbit]')).toHaveStyle({ opacity: '1' });
  });
});
