import { describe, expect, it } from 'vitest';
import { BULLET_GROUP, GROUP_SLOTS } from '@/config/bulletTime.config';
import { createSeededRandom } from '@/utils/random.utils';
import { GROUPS } from './bulletGroups';
import { createGroups, fieldWidthPx, groupDiameterPx, minGroupGapPx } from './bulletGroups.utils';

const VIEWPORTS = [
  { name: 'small phone', width: 360, height: 640 },
  { name: 'phone', width: 390, height: 740 },
  { name: 'phone landscape', width: 844, height: 390 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'laptop', width: 1440, height: 900 },
  { name: 'desktop', width: 1920, height: 1080 },
  { name: 'wide desktop', width: 2560, height: 1440 },
  { name: 'ultrawide', width: 3440, height: 1440 },
] as const;

function groupsIn(zone: string) {
  return GROUPS.filter((group) => group.zone === zone);
}

describe('createSeededRandom', () => {
  it('repeats the same sequence for the same seed', () => {
    const a = createSeededRandom(7);
    const b = createSeededRandom(7);

    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('stays in [0, 1)', () => {
    const random = createSeededRandom(1);
    const values = Array.from({ length: 200 }, () => random());

    expect(values.every((value) => value >= 0 && value < 1)).toBe(true);
  });
});

describe('groupDiameterPx', () => {
  it.each(VIEWPORTS)('stays within the bounds on a $name', ({ width, height }) => {
    const diameter = groupDiameterPx(width, height);

    expect(diameter).toBeGreaterThanOrEqual(BULLET_GROUP.diameter.minPx);
    expect(diameter).toBeLessThanOrEqual(BULLET_GROUP.diameter.maxPx);
  });
});

describe('createGroups', () => {
  it('makes one group per slot, each with the configured number of dots', () => {
    expect(GROUPS).toHaveLength(GROUP_SLOTS.length);
    expect(GROUPS.every((group) => group.dots.length === BULLET_GROUP.dotsPerGroup)).toBe(true);
  });

  it('is deterministic', () => {
    expect(createGroups(GROUP_SLOTS, createSeededRandom(3))).toEqual(
      createGroups(GROUP_SLOTS, createSeededRandom(3)),
    );
  });

  it('keeps every dot inside its group circle, even at the smallest group size', () => {
    const minRadius = BULLET_GROUP.diameter.minPx / 2;
    for (const dot of GROUPS.flatMap((group) => group.dots)) {
      expect(Math.hypot(dot.x, dot.y) + dot.sizePx / 2 / minRadius).toBeLessThanOrEqual(1);
    }
  });

  it('has three left, three right and two center groups', () => {
    expect([groupsIn('left').length, groupsIn('right').length, groupsIn('center').length]).toEqual([
      3, 3, 2,
    ]);
  });

  it('uses only left and center bullets in left groups, with some of each', () => {
    for (const group of groupsIn('left')) {
      const sprites = new Set(group.dots.map((dot) => dot.sprite));

      expect(sprites.has('right')).toBe(false);
      expect(sprites.has('left')).toBe(true);
      expect(sprites.has('centerA') || sprites.has('centerB')).toBe(true);
    }
  });

  it('uses only right and center bullets in right groups, with some of each', () => {
    for (const group of groupsIn('right')) {
      const sprites = new Set(group.dots.map((dot) => dot.sprite));

      expect(sprites.has('left')).toBe(false);
      expect(sprites.has('right')).toBe(true);
      expect(sprites.has('centerA') || sprites.has('centerB')).toBe(true);
    }
  });

  it('uses only center bullets in center groups', () => {
    for (const group of groupsIn('center')) {
      expect(group.dots.every((dot) => dot.sprite.startsWith('center'))).toBe(true);
    }
  });

  it('makes center bullets bigger than side bullets, in a range of sizes', () => {
    const dots = GROUPS.flatMap((group) => group.dots);
    const center = dots.filter((dot) => dot.sprite.startsWith('center')).map((dot) => dot.sizePx);
    const side = dots.filter((dot) => !dot.sprite.startsWith('center')).map((dot) => dot.sizePx);

    expect(Math.max(...center)).toBeGreaterThan(Math.max(...side));
    expect(Math.max(...center) / Math.min(...center)).toBeGreaterThan(2);
    expect(Math.max(...side)).toBeLessThanOrEqual(BULLET_GROUP.dot.sideSizePx[1]);
  });

  it('gives every group and dot a unique id', () => {
    const ids = GROUPS.flatMap((group) => [group.id, ...group.dots.map((dot) => dot.id)]);

    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('group spacing', () => {
  it.each(VIEWPORTS)('never lets groups touch on a $name', (viewport) => {
    expect(minGroupGapPx(GROUPS, viewport)).toBeGreaterThan(0);
  });
});

describe('field width', () => {
  it('keeps the bullets in a centered strip on very wide screens', () => {
    expect(fieldWidthPx(3440)).toBe(BULLET_GROUP.fieldMaxWidthPx);
    expect(fieldWidthPx(390)).toBe(390);
  });
});
