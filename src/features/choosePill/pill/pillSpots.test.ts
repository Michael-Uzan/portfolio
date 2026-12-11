import { describe, expect, it } from 'vitest';
import { HANDS_IMAGE, PILL_HIT_MIN_PX, PILL_SPOTS, PILL_VIEWBOX } from '@/config/choosePill.config';

/** Phone, tablet, desktop and ultrawide; the stage caps at max-w-5xl (1024px) minus 2×16px padding. */
const VIEWPORTS = [320, 375, 768, 1280, 2560];
const STAGE_MAX_PX = 1024;
const PAGE_PADDING_PX = 32;

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

function hitBox(spot: (typeof PILL_SPOTS)[keyof typeof PILL_SPOTS], stageWidth: number): Box {
  const stageHeight = (stageWidth * HANDS_IMAGE.height) / HANDS_IMAGE.width;
  const width = Math.max((spot.widthPct / 100) * stageWidth, PILL_HIT_MIN_PX);
  const height = Math.max((width * PILL_VIEWBOX.height) / PILL_VIEWBOX.width, PILL_HIT_MIN_PX);
  const x = (spot.leftPct / 100) * stageWidth;
  const y = (spot.topPct / 100) * stageHeight;

  return { left: x - width / 2, right: x + width / 2, top: y - height / 2, bottom: y + height / 2 };
}

describe('pill spots', () => {
  for (const viewport of VIEWPORTS) {
    const stageWidth = Math.min(viewport - PAGE_PADDING_PX, STAGE_MAX_PX);
    const stageHeight = (stageWidth * HANDS_IMAGE.height) / HANDS_IMAGE.width;

    it(`keeps the pills apart and inside the photo at ${viewport}px`, () => {
      const red = hitBox(PILL_SPOTS.red, stageWidth);
      const blue = hitBox(PILL_SPOTS.blue, stageWidth);

      expect(red.right).toBeLessThan(blue.left);
      for (const box of [red, blue]) {
        expect(box.left).toBeGreaterThanOrEqual(0);
        expect(box.right).toBeLessThanOrEqual(stageWidth);
        expect(box.top).toBeGreaterThanOrEqual(0);
        expect(box.bottom).toBeLessThanOrEqual(stageHeight);
      }
    });
  }
});
