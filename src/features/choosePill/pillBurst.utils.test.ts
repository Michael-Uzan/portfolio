import { describe, expect, it } from 'vitest';
import { PILL_BURST } from '@/config/choosePill.config';
import { createSeededRandom } from '@/utils/random.utils';
import { arcPoints, burstParticles, createBurstTimeline, planBurst } from './pillBurst.utils';

describe('burstParticles', () => {
  const particles = burstParticles(PILL_BURST, createSeededRandom(7));

  it('makes one particle per configured glyph, each with a glyph', () => {
    expect(particles).toHaveLength(PILL_BURST.glyphs);
    expect(particles.every((particle) => particle.glyph.length > 0)).toBe(true);
  });

  it('flies out in every direction, not to one side', () => {
    expect(particles.some((particle) => particle.dx < 0)).toBe(true);
    expect(particles.some((particle) => particle.dx > 0)).toBe(true);
    expect(particles.some((particle) => particle.dy < 0)).toBe(true);
    expect(particles.some((particle) => particle.dy > 0)).toBe(true);
  });

  it('keeps each flight within the distance range and always falls down', () => {
    const [, maxDistance] = PILL_BURST.distancePx;
    const [minFall, maxFall] = PILL_BURST.fallPx;
    for (const particle of particles) {
      expect(Math.hypot(particle.dx, particle.dy)).toBeLessThanOrEqual(maxDistance);
      expect(particle.fall).toBeGreaterThanOrEqual(minFall);
      expect(particle.fall).toBeLessThanOrEqual(maxFall);
    }
  });
});

describe('arcPoints', () => {
  it('starts at the centre and has one point per segment plus the start', () => {
    const points = arcPoints(0, PILL_BURST, createSeededRandom(3)).split(' ');
    expect(points).toHaveLength(PILL_BURST.arcSegments + 1);
    expect(points[0]).toBe('0,0');
  });

  it('heads along its angle and ends within the arc length', () => {
    const points = arcPoints(Math.PI / 2, PILL_BURST, createSeededRandom(3)).split(' ');
    const [x, y] = (points.at(-1) ?? '').split(',').map(Number);
    const [, maxLength] = PILL_BURST.arcLengthPx;
    expect(y).toBeGreaterThan(0);
    expect(Math.hypot(x ?? 0, y ?? 0)).toBeLessThanOrEqual(maxLength + PILL_BURST.arcJitterPx);
  });
});

describe('planBurst', () => {
  it('plans the configured glyphs and arcs, the same for the same seed', () => {
    const plan = planBurst(PILL_BURST, createSeededRandom(5));
    expect(plan.particles).toHaveLength(PILL_BURST.glyphs);
    expect(plan.arcs).toHaveLength(PILL_BURST.arcs);
    expect(planBurst(PILL_BURST, createSeededRandom(5))).toEqual(plan);
  });
});

describe('createBurstTimeline', () => {
  it('leaves the arcs hidden when it ends', () => {
    const root = document.createElement('div');
    root.innerHTML = '<span data-burst-flash></span><svg><polyline data-burst-arc /></svg>';
    const plan = planBurst(PILL_BURST, createSeededRandom(1));
    createBurstTimeline(root, plan.particles, PILL_BURST).progress(1);

    const arc = root.querySelector<SVGElement>('[data-burst-arc]');
    expect(arc?.style.opacity).toBe('0');
  });
});
