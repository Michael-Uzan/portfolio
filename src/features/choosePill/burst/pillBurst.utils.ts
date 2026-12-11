import { gsap } from '@/lib/gsap';
import { RAIN_GLYPHS } from '@/config/matrixRain.config';
import type { PILL_BURST } from '@/config/choosePill.config';
import type { Random } from '@/types/random.types';
import { between, randomGlyph } from '@/utils/random.utils';
import type { BurstParticle, BurstPlan } from '../choosePill.types';

type BurstConfig = typeof PILL_BURST;

/** Glyphs spread evenly round the pill (with a little jitter), each with its own distance and fall. */
export function burstParticles(config: BurstConfig, random: Random): BurstParticle[] {
  return Array.from({ length: config.glyphs }, (_, index) => {
    const angle = (index / config.glyphs) * Math.PI * 2 + (random() - 0.5) * 2 * config.angleJitter;
    const distance = between(config.distancePx, random);

    return {
      glyph: randomGlyph(RAIN_GLYPHS, random),
      dx: Math.cos(angle) * distance,
      dy: Math.sin(angle) * distance * config.verticalSquash,
      fall: between(config.fallPx, random),
      spin: (random() - 0.5) * 2 * config.spinDeg,
    };
  });
}

/** SVG `points` of one zig-zag arc from the centre along `angle` (radians). */
export function arcPoints(angle: number, config: BurstConfig, random: Random): string {
  const length = between(config.arcLengthPx, random);
  const points = ['0,0'];
  for (let segment = 1; segment <= config.arcSegments; segment++) {
    const along = (segment / config.arcSegments) * length;
    // The last point sits on the line, so the arc ends where it aims.
    const kink = segment === config.arcSegments ? 0 : (random() - 0.5) * 2 * config.arcJitterPx;
    const x = Math.cos(angle) * along - Math.sin(angle) * kink;
    const y = Math.sin(angle) * along + Math.cos(angle) * kink;
    points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }

  return points.join(' ');
}

/** Glyphs and arcs of one burst; arcs aim evenly round the pill, each turned a little at random. */
export function planBurst(config: BurstConfig, random: Random): BurstPlan {
  const particles = burstParticles(config, random);
  const arcs = Array.from({ length: config.arcs }, (_, index) =>
    arcPoints(((index + random()) / config.arcs) * Math.PI * 2, config, random),
  );

  return { particles, arcs };
}

/** Flash and arcs at once, then the glyphs fly out and fall away fading. */
export function createBurstTimeline(
  root: HTMLElement,
  particles: readonly BurstParticle[],
  config: BurstConfig,
): gsap.core.Timeline {
  const timeline = gsap.timeline();
  timeline.fromTo(
    root.querySelector('[data-burst-flash]'),
    { scale: config.flashStartScale, opacity: 1 },
    { scale: config.flashEndScale, opacity: 0, duration: config.flashS, ease: 'power1.in' },
    0,
  );
  timeline.fromTo(
    root.querySelectorAll('[data-burst-arc]'),
    // Lit first, then off, on, off…: steps(1) holds each value for one flicker.
    { opacity: 1 },
    {
      opacity: 0,
      duration: config.arcFlickerS,
      // An even repeat count ends on the hidden value, so no arc stays lit.
      repeat: config.arcFlickers * 2,
      yoyo: true,
      ease: 'steps(1)',
    },
    0,
  );
  root.querySelectorAll('[data-burst-glyph]').forEach((element, index) => {
    const particle = particles[index];
    if (!particle) {
      return;
    }
    const flyEnd = config.burstDelayS + config.burstS;
    timeline.fromTo(
      element,
      { x: 0, y: 0, scale: 0.5, rotation: 0, opacity: 1 },
      { x: particle.dx, y: particle.dy, scale: 1, duration: config.burstS, ease: 'power3.out' },
      config.burstDelayS,
    );
    timeline.to(
      element,
      {
        y: particle.dy + particle.fall,
        rotation: particle.spin,
        opacity: 0,
        duration: config.fallS,
        ease: 'power1.in',
      },
      flyEnd,
    );
  });

  return timeline;
}
