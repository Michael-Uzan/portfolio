import { describe, expect, it } from 'vitest';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { closestPointOnSegment, isOffArena, segmentDistancePx } from './geometry.utils';

const ARENA = { width: 200, height: 100 };

describe('closestPointOnSegment', () => {
  const start = { x: 0, y: 0 };
  const end = { x: 10, y: 0 };

  it('projects a point beside the segment onto it', () => {
    expect(closestPointOnSegment({ x: 4, y: 7 }, start, end)).toEqual({ x: 4, y: 0 });
  });

  it('clamps a point beyond either end to that end', () => {
    expect(closestPointOnSegment({ x: 25, y: 3 }, start, end)).toEqual(end);
    expect(closestPointOnSegment({ x: -5, y: 3 }, start, end)).toEqual(start);
  });

  it('returns the start for a zero-length segment', () => {
    expect(closestPointOnSegment({ x: 5, y: 5 }, start, start)).toEqual(start);
  });
});

describe('segmentDistancePx', () => {
  it('is 0 for a point on the segment', () => {
    expect(segmentDistancePx({ x: 50, y: 50 }, { x: 0, y: 50 }, { x: 100, y: 50 }, ARENA)).toBe(0);
  });

  it('measures in px, not %', () => {
    // 10% of the 100px height above a horizontal segment = 10px
    expect(segmentDistancePx({ x: 50, y: 40 }, { x: 0, y: 50 }, { x: 100, y: 50 }, ARENA)).toBe(10);
  });

  it('measures to the segment end when the point is past it', () => {
    // 20px past the end along x (10% of 200px)
    expect(segmentDistancePx({ x: 60, y: 50 }, { x: 0, y: 50 }, { x: 50, y: 50 }, ARENA)).toBe(20);
  });

  it('is the distance to the start for a zero-length segment', () => {
    expect(segmentDistancePx({ x: 10, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, ARENA)).toBe(20);
  });
});

describe('isOffArena', () => {
  const margin = STACK_INVADERS.laserCullMarginPct;

  it('keeps points inside the arena and inside the margin', () => {
    expect(isOffArena({ x: 50, y: 50 })).toBe(false);
    expect(isOffArena({ x: -margin, y: 100 + margin })).toBe(false);
  });

  it('drops points past the margin on any side', () => {
    expect(isOffArena({ x: -margin - 1, y: 50 })).toBe(true);
    expect(isOffArena({ x: 100 + margin + 1, y: 50 })).toBe(true);
    expect(isOffArena({ x: 50, y: -margin - 1 })).toBe(true);
    expect(isOffArena({ x: 50, y: 100 + margin + 1 })).toBe(true);
  });
});
