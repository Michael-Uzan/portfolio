import { describe, expect, it } from 'vitest';
import { HANDOFF } from '@/config/handoff.config';
import { ROUTE, STATION_LAYOUT } from '@/config/journey.config';
import { buildRoute } from '../route/buildRoute';
import { FACING, NO_STATION } from './journeyScroll.consts';
import {
  activeStationAtY,
  digitsAtY,
  positionAtY,
  rabbitPose,
  reachedExit,
  revealedDigits,
  stationScrollTop,
  tunnelLetter,
} from './journeyScroll.utils';

const route = buildRoute({ slots: STATION_LAYOUT, viewportWidth: 1440 });
function stationY(index: number): number {
  return route.points[index]?.y ?? 0;
}

describe('positionAtY', () => {
  it('is the start at y 0', () => {
    expect(positionAtY(route, 0)).toMatchObject({ ...route.start, segmentIndex: 0, along: 0 });
  });

  it('lands exactly on a station at its y', () => {
    const position = positionAtY(route, stationY(2));

    expect(position.x).toBeCloseTo(route.points[2]?.x ?? 0, 5);
    expect(position.segmentIndex).toBe(2);
  });

  it('clamps past the end', () => {
    expect(positionAtY(route, route.end.y + 500)).toMatchObject(route.end);
  });
});

describe('digitsAtY', () => {
  it('shows nothing at the start', () => {
    expect(digitsAtY(route, 0).every((count) => count === 0)).toBe(true);
  });

  it('fills passed segments and nothing after the current one', () => {
    const digits = digitsAtY(route, stationY(3) + 1);

    expect(digits.slice(0, 4)).toEqual(route.segments.slice(0, 4).map((segment) => segment.digits));
    expect(digits.slice(5).every((count) => count === 0)).toBe(true);
  });

  it('fills everything at the end', () => {
    expect(digitsAtY(route, route.end.y)).toEqual(route.segments.map((segment) => segment.digits));
  });
});

describe('revealedDigits', () => {
  it('waits until the rabbit clears the node gap', () => {
    const segment = route.segments[1];
    if (!segment) {
      throw new Error('no segment');
    }

    expect(revealedDigits(segment, ROUTE.nodeGapPx - 1)).toBe(0);
    expect(revealedDigits(segment, segment.length)).toBe(segment.digits);
  });
});

describe('activeStationAtY / reachedExit', () => {
  it('has no station before the first one', () => {
    expect(activeStationAtY(route, stationY(0) - 1)).toBe(NO_STATION);
  });

  it('activates a station once the rabbit reaches it', () => {
    expect(activeStationAtY(route, stationY(4))).toBe(4);
    expect(activeStationAtY(route, stationY(5) - 1)).toBe(4);
  });

  it('reaches the exit when the rabbit enters the fade zone', () => {
    const entry = route.end.y - ROUTE.exitFadePx;

    expect(reachedExit(route, entry - 1)).toBe(false);
    expect(reachedExit(route, entry)).toBe(true);
  });
});

describe('rabbitPose', () => {
  it('is fully opaque mid-route', () => {
    expect(rabbitPose(route, stationY(3), null).opacity).toBe(1);
  });

  it('fades out over the last exitFadePx and is gone at the end', () => {
    const inside = rabbitPose(route, route.end.y - ROUTE.exitFadePx / 2, null).opacity;

    expect(inside).toBeGreaterThan(0);
    expect(inside).toBeLessThan(1);
    expect(rabbitPose(route, route.end.y - ROUTE.exitFadePx, null).opacity).toBe(1);
    expect(rabbitPose(route, route.end.y, null).opacity).toBe(0);
  });

  it('has no opacity when hidden', () => {
    expect(rabbitPose(route, 0, null).opacity).toBe(0);
  });

  it('is hidden at y 0, so the seam rabbit is the only one on screen', () => {
    expect(rabbitPose(route, 0, null).visible).toBe(false);
  });

  it('hides inside the title band', () => {
    const band = { top: 20, bottom: 140, left: 200, width: 320 };

    expect(rabbitPose(route, 80, band).visible).toBe(false);
    expect(rabbitPose(route, 160, band).visible).toBe(true);
  });

  it('faces the way the segment heads', () => {
    const first = route.segments[0];
    const expected = first && first.to.x < first.from.x ? FACING.left : FACING.right;

    expect(rabbitPose(route, 10, null).facing).toBe(expected);
  });
});

describe('tunnelLetter', () => {
  const band = { top: 0, bottom: 100, left: 100, width: 200 };

  it('is null outside the title', () => {
    expect(
      tunnelLetter(band, 20, { x: 150, y: 150, facing: FACING.right, visible: true, opacity: 1 }),
    ).toBeNull();
  });

  it('maps the rabbit x to the letter above it', () => {
    expect(
      tunnelLetter(band, 20, { x: 200, y: 50, facing: FACING.right, visible: false, opacity: 0 }),
    ).toBe(10);
  });
});

describe('stationScrollTop', () => {
  it('puts the station on the hand-off line, nudged past it', () => {
    const top = stationScrollTop(1000, { x: 0, y: 400 }, 800);

    expect(top).toBe(1000 + 400 - 800 * HANDOFF.lineRatio + ROUTE.scrollNudgePx);
  });
});
