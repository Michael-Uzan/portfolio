import type { CSSProperties } from 'react';
import { FALL, FALL_TRAIL, RABBIT_COLORS, SEAM } from '@/config/rabbit.config';
import { MATRIX_RAIN } from '@/config/matrixRain.config';
import { SEAM_KIND } from '@/consts/rabbit.consts';
import type { SeamKind } from '@/types/rabbit.types';
import { clamp, easeInOutQuad } from '@/utils/math.utils';
import { randomGlyph } from '@/utils/random.utils';
import type { FallPose, FallViewport } from './rabbitFall.types';

export const TRAIL_GLYPHS = Array.from(MATRIX_RAIN.glyphs);

function swayPx(viewportWidth: number): number {
  return Math.min(FALL.swayMaxPx, viewportWidth * FALL.swayViewportRatio);
}

/**
 * Where the rabbit is at `progress` through its seam. A fall enters above the screen and leaves below;
 * a landing follows the same curve, but sway and spin ease to zero and it stops at `landY`.
 */
export function fallPose(progress: number, kind: SeamKind, viewport: FallViewport): FallPose {
  const p = clamp(progress, 0, 1);
  const eased = easeInOutQuad(p);
  const landing = kind === SEAM_KIND.land;
  const settle = landing ? 1 - eased : 1;
  const endY = landing ? viewport.landY : viewport.height + FALL.sizePx;
  const fadeOut = landing ? 1 : (1 - p) * FALL.edgeFade;
  const x = Math.sin(p * Math.PI * 2 * FALL.swings) * swayPx(viewport.width) * settle;
  const y = -FALL.sizePx + eased * (endY + FALL.sizePx);
  const rotation = (landing ? 1 - eased : eased) * FALL.turnsDeg;
  const opacity = Math.min(1, p * FALL.edgeFade, fadeOut);

  return { x, y, rotation, opacity };
}

function trailPose(
  progress: number,
  index: number,
  kind: SeamKind,
  viewport: FallViewport,
  baseAlpha: number,
): FallPose {
  if (progress <= 0) {
    return { x: 0, y: 0, rotation: 0, opacity: 0 };
  }
  const pose = fallPose(progress, kind, viewport);
  const opacity = baseAlpha * (FALL_TRAIL.alphaStart - index * FALL_TRAIL.alphaStep);

  return { x: pose.x, y: pose.y + FALL.sizePx / 2, rotation: 0, opacity };
}

/** One pose per trail glyph, each a fixed step behind the rabbit on the same curve. */
export function trailPoses(progress: number, kind: SeamKind, viewport: FallViewport): FallPose[] {
  const p = clamp(progress, 0, 1);
  const head = fallPose(p, kind, viewport);
  const landFade =
    kind === SEAM_KIND.land
      ? clamp((FALL_TRAIL.landFadeEnd - p) * FALL_TRAIL.landFadeRate, 0, 1)
      : 1;
  const baseAlpha = head.opacity * landFade;
  const poses = Array.from({ length: FALL_TRAIL.count }, (_, index) =>
    trailPose(p - (index + 1) * FALL_TRAIL.step, index, kind, viewport, baseAlpha),
  );

  return poses;
}

export const FALLING_RABBIT_STYLE: CSSProperties = {
  width: FALL.sizePx,
  height: FALL.sizePx,
  marginLeft: -FALL.sizePx / 2,
  color: RABBIT_COLORS.fall,
  filter: `drop-shadow(0 0 ${FALL.glowPx}px ${RABBIT_COLORS.fallGlow})`,
};

export const TRAIL_GLYPH_STYLE: CSSProperties = {
  fontSize: FALL_TRAIL.fontPx,
  lineHeight: 1,
  marginLeft: -FALL_TRAIL.fontPx / 2,
  color: MATRIX_RAIN.trailColor,
  fontFamily: MATRIX_RAIN.fontFamily,
};

export function seamHeight(reducedMotion: boolean): string {
  const svh = reducedMotion ? SEAM.reducedHeightSvh : SEAM.heightSvh;

  return `${svh}svh`;
}

/** Screen numbers for this frame; the landed rabbit's bottom sits on the seam's bottom. */
function fallViewport(seam: HTMLElement): FallViewport {
  const { bottom } = seam.getBoundingClientRect();

  return { width: window.innerWidth, height: window.innerHeight, landY: bottom - FALL.sizePx };
}

/** Poses are screen-space; elements are positioned inside the seam, so subtract its top. */
function setPose(element: HTMLElement, pose: FallPose, seamTop: number): void {
  element.style.opacity = String(pose.opacity);
  element.style.transform = `translate(${pose.x}px, ${pose.y - seamTop}px) rotate(${pose.rotation}deg)`;
}

export function applyFall(
  seam: HTMLElement,
  rabbit: HTMLElement,
  trail: readonly HTMLElement[],
  progress: number,
  kind: SeamKind,
): void {
  const viewport = fallViewport(seam);
  const seamTop = seam.getBoundingClientRect().top;
  setPose(rabbit, fallPose(progress, kind, viewport), seamTop);
  trailPoses(progress, kind, viewport).forEach((pose, index) => {
    const glyph = trail[index];
    if (glyph) {
      setPose(glyph, pose, seamTop);
    }
  });
}

export function rerollTrail(trail: readonly HTMLElement[], random: () => number): void {
  for (const glyph of trail) {
    if (random() < FALL_TRAIL.rerollChance) {
      glyph.textContent = randomGlyph(TRAIL_GLYPHS, random);
    }
  }
}
