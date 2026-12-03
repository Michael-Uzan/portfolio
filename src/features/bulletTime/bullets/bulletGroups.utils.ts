import { GROUP_ZONE } from '@/consts/bulletTime.consts';
import { BULLET_GROUP } from '@/config/bulletTime.config';
import type { Random } from '@/types/random.types';
import type {
  BulletSprite,
  DotSpec,
  GroupSlot,
  GroupSpec,
  GroupZone,
} from '@/types/bulletTime.types';
import { between } from '@/utils/random.utils';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Width of the strip the groups are placed in: the screen, up to a cap. */
export function fieldWidthPx(viewportWidth: number): number {
  return Math.min(viewportWidth, BULLET_GROUP.fieldMaxWidthPx);
}

/** Pixel diameter of a group; `GROUP_DIAMETER_CSS` is the same rule for the stylesheet. */
export function groupDiameterPx(viewportWidth: number, viewportHeight: number): number {
  const { diameter } = BULLET_GROUP;
  const size = Math.min(viewportWidth * diameter.widthRatio, viewportHeight * diameter.heightRatio);

  return clamp(size, diameter.minPx, diameter.maxPx);
}

function randomSign(random: Random): number {
  return random() < 0.5 ? -1 : 1;
}

function pickSprite(zone: GroupZone, dotIndex: number, random: Random): BulletSprite {
  const pool: readonly BulletSprite[] = BULLET_GROUP.zoneSprites[zone];
  // Side groups always get one side-view and one center bullet; the rest are random from the pool.
  if (zone !== GROUP_ZONE.center && dotIndex < 2) {
    return dotIndex === 0
      ? (pool[0] ?? 'centerA')
      : (BULLET_GROUP.zoneSprites.center[0] ?? 'centerA');
  }

  return pool[Math.floor(random() * pool.length)] ?? 'centerA';
}

function createDot(id: string, zone: GroupZone, dotIndex: number, random: Random): DotSpec {
  const { diameter, dot } = BULLET_GROUP;
  const sprite = pickSprite(zone, dotIndex, random);
  const sizePx = between(sprite.startsWith('center') ? dot.centerSizePx : dot.sideSizePx, random);
  // Keep the whole dot inside the circle even at the smallest group size.
  const reach = 1 - sizePx / diameter.minPx;
  const angle = random() * Math.PI * 2;
  const distance = between([dot.offset[0], Math.min(dot.offset[1], reach)], random);

  return {
    id,
    sprite,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    sizePx,
    sway: {
      x: between(dot.swayPx, random) * randomSign(random),
      y: between(dot.swayPx, random) * randomSign(random),
    },
    durationS: between(dot.durationS, random),
    pulse: random() < dot.pulseChance,
  };
}

/** Builds the groups from their slots. Pass a seeded `random` so the layout is the same on every load. */
export function createGroups(slots: readonly GroupSlot[], random: Random): GroupSpec[] {
  return slots.map((slot, index) => {
    const id = `g${index + 1}`;

    return {
      id,
      zone: slot.zone,
      xPct: slot.xPct,
      yPct: slot.yPct,
      drift: {
        x: between(BULLET_GROUP.driftPx, random) * randomSign(random),
        y: between(BULLET_GROUP.driftPx, random) * randomSign(random),
      },
      durationS: between(BULLET_GROUP.driftDurationS, random),
      dots: Array.from({ length: BULLET_GROUP.dotsPerGroup }, (_, dotIndex) =>
        createDot(`${id}-d${dotIndex + 1}`, slot.zone, dotIndex, random),
      ),
    };
  });
}

interface Viewport {
  width: number;
  height: number;
}

/**
 * Smallest gap in px between any two groups once each has swayed the full way toward the other.
 * Positive means they can never touch.
 */
export function minGroupGapPx(groups: readonly GroupSpec[], viewport: Viewport): number {
  const sectionHeight = Math.max(viewport.height, BULLET_GROUP.sectionMinHeightPx);
  const size = groupDiameterPx(viewport.width, viewport.height);
  let smallest = Infinity;
  groups.forEach((a, index) => {
    for (const b of groups.slice(index + 1)) {
      const distance = Math.hypot(
        ((a.xPct - b.xPct) / 100) * fieldWidthPx(viewport.width),
        ((a.yPct - b.yPct) / 100) * sectionHeight,
      );
      const sway = driftReach(a) + driftReach(b);
      smallest = Math.min(smallest, distance - size - sway);
    }
  });

  return smallest;
}

function driftReach(group: GroupSpec): number {
  return Math.hypot(group.drift.x, group.drift.y);
}
