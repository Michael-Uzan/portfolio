import centerA from '@/assets/bullet-time/bullet-center-a.webp';
import centerB from '@/assets/bullet-time/bullet-center-b.webp';
import left from '@/assets/bullet-time/bullet-left.webp';
import right from '@/assets/bullet-time/bullet-right.webp';
import type { BulletSprite } from '@/types/bulletTime.types';

export const BULLET_SPRITES: Record<BulletSprite, string> = {
  left,
  right,
  centerA,
  centerB,
};
