import { describe, expect, it } from 'vitest';
import { ROUTE, STATION_LAYOUT } from '@/config/journey.config';
import { journey } from '@/content/journey';
import { buildRoute } from './buildRoute';
import { routeWidth } from './route.utils';

const WIDTHS = [344, 390, 768, 1440, 2560];

describe('buildRoute', () => {
  it('has one slot per journey station', () => {
    expect(STATION_LAYOUT).toHaveLength(journey.length);
  });

  it('starts at the top centre, where the rabbit lands', () => {
    const route = buildRoute({ slots: STATION_LAYOUT, viewportWidth: 1440 });

    expect(route.start).toEqual({ x: ROUTE.maxWidthPx / 2, y: 0 });
  });

  it('has one point per slot and one more segment, ending at the end point', () => {
    const route = buildRoute({ slots: STATION_LAYOUT, viewportWidth: 1440 });

    expect(route.points).toHaveLength(STATION_LAYOUT.length);
    expect(route.segments).toHaveLength(STATION_LAYOUT.length + 1);
    expect(route.segments.at(-1)?.to).toEqual(route.end);
    expect(route.height).toBe(route.end.y + ROUTE.endPadPx);
  });

  it('chains segments: each starts where the previous one ends', () => {
    const { segments, start } = buildRoute({ slots: STATION_LAYOUT, viewportWidth: 1440 });

    expect(segments[0]?.from).toEqual(start);
    segments.slice(1).forEach((segment, index) => {
      expect(segment.from).toEqual(segments[index]?.to);
    });
  });

  it.each(WIDTHS)('only goes down and never flatter than minDropDeg at %ipx', (viewportWidth) => {
    const { segments, width } = buildRoute({ slots: STATION_LAYOUT, viewportWidth });

    expect(width).toBe(routeWidth(viewportWidth));
    for (const segment of segments) {
      expect(segment.to.y).toBeGreaterThan(segment.from.y);
      expect(segment.angleDeg).toBeGreaterThanOrEqual(ROUTE.minDropDeg - 0.1);
      expect(segment.angleDeg).toBeLessThanOrEqual(180 - ROUTE.minDropDeg + 0.1);
    }
  });

  it('places each station at its xRatio', () => {
    const route = buildRoute({ slots: STATION_LAYOUT, viewportWidth: 1440 });

    route.points.forEach((point, index) => {
      expect(point.x).toBeCloseTo((STATION_LAYOUT[index]?.xRatio ?? 0) * route.width, 0);
    });
  });

  it('gives segments different lengths and angles', () => {
    const { segments } = buildRoute({ slots: STATION_LAYOUT, viewportWidth: 1440 });

    expect(new Set(segments.map((segment) => segment.length)).size).toBeGreaterThan(4);
    expect(new Set(segments.map((segment) => segment.angleDeg)).size).toBeGreaterThan(4);
  });

  it('still has a start → end segment with no stations', () => {
    const route = buildRoute({ slots: [], viewportWidth: 390 });

    expect(route.points).toEqual([]);
    expect(route.segments).toHaveLength(1);
  });
});
