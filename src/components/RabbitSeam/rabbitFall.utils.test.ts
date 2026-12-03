import { describe, expect, it } from 'vitest';
import { FALL, FALL_TRAIL } from '@/config/rabbit.config';
import { SEAM_KIND } from '@/consts/rabbit.consts';
import { fallPose, trailPoses } from './rabbitFall.utils';
import type { FallViewport } from './rabbitFall.types';

const DESKTOP: FallViewport = { width: 1280, height: 800, landY: 600 };
const FOLD: FallViewport = { width: 344, height: 882, landY: 700 };
const STEPS = Array.from({ length: 101 }, (_, i) => i / 100);

describe('fallPose', () => {
  it('fall: starts hidden above the viewport', () => {
    const pose = fallPose(0, SEAM_KIND.fall, DESKTOP);
    expect(pose.y).toBe(-FALL.sizePx);
    expect(pose.opacity).toBe(0);
  });

  it('fall: ends hidden below the viewport', () => {
    const pose = fallPose(1, SEAM_KIND.fall, DESKTOP);
    expect(pose.y).toBe(DESKTOP.height + FALL.sizePx);
    expect(pose.opacity).toBe(0);
  });

  it('fall: fully visible and half-tumbled in the middle', () => {
    const pose = fallPose(0.5, SEAM_KIND.fall, DESKTOP);
    expect(pose.opacity).toBe(1);
    expect(pose.rotation).toBe(FALL.turnsDeg / 2);
  });

  it('land: comes to rest upright at the landing spot', () => {
    const pose = fallPose(1, SEAM_KIND.land, DESKTOP);
    expect(pose.y).toBe(DESKTOP.landY);
    expect(pose.x).toBeCloseTo(0);
    expect(pose.rotation).toBe(0);
    expect(pose.opacity).toBe(1);
  });

  it('clamps progress outside 0..1', () => {
    expect(fallPose(1.4, SEAM_KIND.land, DESKTOP)).toEqual(fallPose(1, SEAM_KIND.land, DESKTOP));
  });

  it('never sways wider than 20% of a phone screen', () => {
    const limit = FOLD.width * FALL.swayViewportRatio;
    for (const progress of STEPS) {
      expect(Math.abs(fallPose(progress, SEAM_KIND.fall, FOLD).x)).toBeLessThanOrEqual(limit);
    }
  });

  it('caps the sway on wide screens', () => {
    for (const progress of STEPS) {
      expect(Math.abs(fallPose(progress, SEAM_KIND.fall, DESKTOP).x)).toBeLessThanOrEqual(
        FALL.swayMaxPx,
      );
    }
  });
});

describe('trailPoses', () => {
  it('has one pose per trail glyph', () => {
    expect(trailPoses(0.5, SEAM_KIND.fall, DESKTOP)).toHaveLength(FALL_TRAIL.count);
  });

  it('hides glyphs whose point on the path is not reached yet', () => {
    const poses = trailPoses(FALL_TRAIL.step / 2, SEAM_KIND.fall, DESKTOP);
    expect(poses.every((pose) => pose.opacity === 0)).toBe(true);
  });

  it('follows the rabbit path, centred on the rabbit', () => {
    const [first] = trailPoses(0.5, SEAM_KIND.fall, DESKTOP);
    const behind = fallPose(0.5 - FALL_TRAIL.step, SEAM_KIND.fall, DESKTOP);
    expect(first?.x).toBeCloseTo(behind.x);
    expect(first?.y).toBeCloseTo(behind.y + FALL.sizePx / 2);
  });

  it('fades each glyph more than the one before', () => {
    const poses = trailPoses(0.5, SEAM_KIND.fall, DESKTOP);
    for (let i = 1; i < poses.length; i++) {
      expect(poses[i]?.opacity).toBeLessThan(poses[i - 1]?.opacity ?? 0);
    }
  });

  it('land: the trail is gone at touchdown', () => {
    const poses = trailPoses(1, SEAM_KIND.land, DESKTOP);
    expect(poses.every((pose) => pose.opacity === 0)).toBe(true);
  });
});
