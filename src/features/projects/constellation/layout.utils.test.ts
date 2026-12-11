import { describe, expect, it } from 'vitest';
import { BINARY } from '@/config/binary.config';
import { HUB, PROJECTS_STRIP } from '@/config/projects.config';
import { projects } from '@/content/projects/projects';
import type { Box } from '@/types/projects.types';
import {
  boxCenter,
  cardSide,
  hubBox,
  layoutFor,
  spokeHubRadius,
  spokePath,
  spokeStart,
  spotFor,
  stripSize,
  tileBox,
} from './layout.utils';

const VIEWPORTS: [number, number][] = [
  [320, 568],
  [390, 660],
  [390, 880],
  [768, 1024],
  [1280, 800],
  [1440, 900],
  [2560, 1440],
];

/** The box a tile covers once tilted: a rotated rectangle's bounds. */
function tiltedBounds(box: Box, tiltDeg: number): Box {
  const radians = (Math.abs(tiltDeg) * Math.PI) / 180;
  const width = box.width * Math.cos(radians) + box.height * Math.sin(radians);
  const height = box.width * Math.sin(radians) + box.height * Math.cos(radians);

  return {
    left: box.left - (width - box.width) / 2,
    top: box.top - (height - box.height) / 2,
    width,
    height,
  };
}

function overlaps(first: Box, second: Box): boolean {
  return (
    first.left < second.left + second.width &&
    second.left < first.left + first.width &&
    first.top < second.top + second.height &&
    second.top < first.top + first.height
  );
}

describe('constellation layout', () => {
  for (const [width, height] of VIEWPORTS) {
    it(`keeps tilted tiles apart, off the hub and inside the strip at ${width}×${height}`, () => {
      const layout = layoutFor(width);
      const strip = stripSize(width, height);
      const hub = hubBox(layout, strip);
      const boxes = projects.map((project) =>
        tiltedBounds(tileBox(project.slug, layout, strip), spotFor(project.slug, layout).tiltDeg),
      );

      boxes.forEach((box, index) => {
        expect(overlaps(box, hub)).toBe(false);
        expect(box.left).toBeGreaterThanOrEqual(0);
        expect(box.top).toBeGreaterThanOrEqual(0);
        expect(box.left + box.width).toBeLessThanOrEqual(strip.width);
        expect(box.top + box.height).toBeLessThanOrEqual(strip.height);
        boxes.slice(index + 1).forEach((other) => {
          expect(overlaps(box, other)).toBe(false);
        });
      });
    });
  }

  it('uses the phone layout below 768px and the desktop layout from it', () => {
    expect(layoutFor(767)).toBe('phone');
    expect(layoutFor(768)).toBe('desktop');
  });

  it('never makes the strip taller than the screen', () => {
    expect(stripSize(390, 600).height).toBeLessThanOrEqual(600);
  });

  it('leaves room on a short phone for the heading and intro above the strip', () => {
    expect(stripSize(375, 667).height).toBeLessThanOrEqual(667 - PROJECTS_STRIP.phoneHeadPx);
    // A tall phone keeps the full-size strip.
    expect(stripSize(390, 880).height).toBeCloseTo(358 * PROJECTS_STRIP.phoneAspect);
  });

  it('draws a spoke from a tile to the hub centre', () => {
    const path = spokePath({ x: 10, y: 20 }, { x: 110, y: 120 }, 0.18);

    expect(path.startsWith('M10,20 Q')).toBe(true);
    expect(path.endsWith(' 110,120')).toBe(true);
  });

  it('starts a spoke where the line to the hub leaves the tile, clear of its caption', () => {
    const tile: Box = { left: 0, top: 0, width: 100, height: 80 };

    expect(spokeStart(tile, { x: 50, y: 200 })).toEqual({ x: 50, y: 80 });
    expect(spokeStart(tile, { x: 300, y: 40 })).toEqual({ x: 100, y: 40 });
    expect(spokeStart(tile, { x: 250, y: 240 })).toEqual({ x: 90, y: 80 });
  });

  it('stops a spoke outside the ring glyphs, so the two never overlap', () => {
    const diameter = 144;
    const ringOuter = diameter * HUB.ringRadiusRatio + BINARY.fontPx;

    expect(spokeHubRadius(diameter)).toBeGreaterThan(ringOuter);
  });

  it('centres a box', () => {
    expect(boxCenter({ left: 10, top: 20, width: 40, height: 60 })).toEqual({ x: 30, y: 50 });
  });

  it('puts the card on the left when it would overflow the right edge', () => {
    const strip = { width: 700, height: 450 };
    const right: Box = { left: 560, top: 100, width: 100, height: 84 };
    const left: Box = { left: 40, top: 100, width: 100, height: 84 };

    expect(cardSide(right, strip, 300)).toBe('left');
    expect(cardSide(left, strip, 300)).toBe('right');
  });
});
