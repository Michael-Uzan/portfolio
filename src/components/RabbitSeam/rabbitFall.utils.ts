import { RAIN_GLYPHS } from '@/config/matrixRain.config';
import { FALL, FALL_TRAIL, SEAM } from '@/config/rabbit.config';
import { SEAM_KIND } from '@/consts/rabbit.consts';
import type { SeamKind } from '@/types/rabbit.types';
import { clamp, easeInOutQuad } from '@/utils/math.utils';
import { randomGlyph } from '@/utils/random.utils';
import type { FallPose, FallSpace } from './rabbitFall.types';

function swayPx(viewportWidth: number): number {
  return Math.min(FALL.swayMaxPx, viewportWidth * FALL.swayViewportRatio);
}

/**
 * Where the rabbit is at `progress` through its seam. It stays inside the black seam, top to bottom, so it
 * never covers a section. A fall fades in and out at the edges; a landing eases sway and spin to zero and rests on the bottom.
 */
export function fallPose(progress: number, kind: SeamKind, space: FallSpace): FallPose {
  const clampedProgress = clamp(progress, 0, 1);
  const eased = easeInOutQuad(clampedProgress);
  const landing = kind === SEAM_KIND.land;
  const settle = landing ? 1 - eased : 1;
  const fadeOut = landing ? 1 : (1 - clampedProgress) * FALL.edgeFade;
  const x = Math.sin(clampedProgress * Math.PI * 2 * FALL.swings) * swayPx(space.width) * settle;
  const y = eased * Math.max(0, space.seamHeight - FALL.sizePx);
  const rotation = (landing ? 1 - eased : eased) * FALL.turnsDeg;
  const opacity = Math.min(1, clampedProgress * FALL.edgeFade, fadeOut);

  return { x, y, rotation, opacity };
}

function trailPose(
  progress: number,
  index: number,
  kind: SeamKind,
  space: FallSpace,
  baseAlpha: number,
): FallPose {
  if (progress <= 0) {
    return { x: 0, y: 0, rotation: 0, opacity: 0 };
  }
  const pose = fallPose(progress, kind, space);
  const opacity = baseAlpha * (FALL_TRAIL.alphaStart - index * FALL_TRAIL.alphaStep);

  return { x: pose.x, y: pose.y + FALL.sizePx / 2, rotation: 0, opacity };
}

/** One pose per trail glyph, each a fixed step behind the rabbit on the same curve. */
export function trailPoses(progress: number, kind: SeamKind, space: FallSpace): FallPose[] {
  const clampedProgress = clamp(progress, 0, 1);
  const head = fallPose(clampedProgress, kind, space);
  const landFade =
    kind === SEAM_KIND.land
      ? clamp((FALL_TRAIL.landFadeEnd - clampedProgress) * FALL_TRAIL.landFadeRate, 0, 1)
      : 1;
  const baseAlpha = head.opacity * landFade;
  const poses = Array.from({ length: FALL_TRAIL.count }, (_, index) =>
    trailPose(clampedProgress - (index + 1) * FALL_TRAIL.step, index, kind, space, baseAlpha),
  );

  return poses;
}

export function seamHeight(reducedMotion: boolean): string {
  const svh = reducedMotion ? SEAM.reducedHeightSvh : SEAM.heightSvh;

  return `${svh}svh`;
}

function fallSpace(seam: HTMLElement): FallSpace {
  return { width: window.innerWidth, seamHeight: seam.offsetHeight };
}

function setPose(element: HTMLElement, pose: FallPose): void {
  element.style.opacity = String(pose.opacity);
  element.style.transform = `translate(${pose.x}px, ${pose.y}px) rotate(${pose.rotation}deg)`;
}

export function applyFall(
  seam: HTMLElement,
  rabbit: HTMLElement,
  trail: readonly HTMLElement[],
  progress: number,
  kind: SeamKind,
): void {
  const space = fallSpace(seam);
  setPose(rabbit, fallPose(progress, kind, space));
  trailPoses(progress, kind, space).forEach((pose, index) => {
    const glyph = trail[index];
    if (glyph) {
      setPose(glyph, pose);
    }
  });
}

export function rerollTrail(trail: readonly HTMLElement[], random: () => number): void {
  for (const glyph of trail) {
    if (random() < FALL_TRAIL.rerollChance) {
      glyph.textContent = randomGlyph(RAIN_GLYPHS, random);
    }
  }
}
