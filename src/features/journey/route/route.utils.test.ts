import { describe, expect, it } from 'vitest';
import { BINARY, ROUTE } from '@/config/journey.config';
import { TEXT_ANCHOR } from './route.consts';
import {
  binaryDigits,
  dashStart,
  dropFor,
  pointAlong,
  routeWidth,
  segmentDigits,
  segmentTextLayout,
  toSegment,
} from './route.utils';

describe('routeWidth', () => {
  it('keeps the gutters on a phone', () => {
    expect(routeWidth(344)).toBe(344 - ROUTE.gutterPx * 2);
  });

  it('caps wide screens', () => {
    expect(routeWidth(1920)).toBe(ROUTE.maxWidthPx);
  });
});

describe('dropFor', () => {
  it('keeps the tuned gap when the segment is already steep', () => {
    expect(dropFor(300, 50)).toBe(300);
  });

  it('pushes a wide sideways step down so it stays at least minDropDeg steep', () => {
    const drop = dropFor(10, 400);
    const angle = (Math.atan2(drop, 400) * 180) / Math.PI;

    expect(angle).toBeCloseTo(ROUTE.minDropDeg, 5);
  });
});

describe('segmentDigits', () => {
  it('fits digits between the two node gaps', () => {
    expect(segmentDigits(ROUTE.nodeGapPx * 2 + BINARY.charPx * 10)).toBe(10);
  });

  it('never goes negative on a tiny segment', () => {
    expect(segmentDigits(5)).toBe(0);
  });
});

describe('binaryDigits', () => {
  it('alternates starting with 1', () => {
    expect(binaryDigits(5)).toBe('10101');
  });

  it('is empty for 0', () => {
    expect(binaryDigits(0)).toBe('');
  });
});

describe('segmentTextLayout', () => {
  it('reads along a segment heading right', () => {
    const layout = segmentTextLayout(toSegment({ x: 0, y: 0 }, { x: 100, y: 100 }));

    expect(layout).toEqual({ rotateDeg: 45, anchor: TEXT_ANCHOR.start, dx: ROUTE.nodeGapPx });
  });

  it('turns a left-heading segment so digits are not upside down', () => {
    const layout = segmentTextLayout(toSegment({ x: 100, y: 0 }, { x: 0, y: 100 }));

    expect(layout).toEqual({ rotateDeg: -45, anchor: TEXT_ANCHOR.end, dx: -ROUTE.nodeGapPx });
  });
});

describe('pointAlong / dashStart', () => {
  const segment = toSegment({ x: 0, y: 0 }, { x: 0, y: 400 });

  it('walks the segment from its start', () => {
    expect(pointAlong(segment, 100)).toEqual({ x: 0, y: 100 });
  });

  it('starts the dash at the segment start when nothing is revealed', () => {
    expect(dashStart(segment, 0)).toEqual(segment.from);
  });

  it('starts the dash right after the revealed digits', () => {
    expect(dashStart(segment, 4)).toEqual({ x: 0, y: ROUTE.nodeGapPx + 4 * BINARY.charPx });
  });

  it('hides the dash once every digit shows', () => {
    expect(dashStart(segment, segment.digits)).toEqual(segment.to);
  });
});
