import type { GROUP_ZONE } from '@/consts/bulletTime.consts';
import type { z } from 'zod';
import type { terminalBlockSchema } from '@/content/bulletTime.schemas';

export type TerminalBlock = z.infer<typeof terminalBlockSchema>;

export type BulletSprite = 'left' | 'right' | 'centerA' | 'centerB';

/** One small bullet inside a group. `x` and `y` are offsets from the group's center, as a fraction of its radius. */
export interface DotSpec {
  id: string;
  sprite: BulletSprite;
  x: number;
  y: number;
  sizePx: number;
  /** How far the dot wanders from its spot, in px. */
  sway: { x: number; y: number };
  durationS: number;
  /** Also breathes in and out. */
  pulse: boolean;
}

/** A cluster of dots the visitor clicks as one. Position is the group's center, in percent of the section. */
/** Which side of Neo a group sits on; it decides which bullets fly in it. */
export type GroupZone = (typeof GROUP_ZONE)[keyof typeof GROUP_ZONE];

export interface GroupSpec {
  id: string;
  zone: GroupZone;
  xPct: number;
  yPct: number;
  /** How far the whole group sways, in px. */
  drift: { x: number; y: number };
  durationS: number;
  dots: readonly DotSpec[];
}

export interface GroupSlot {
  zone: GroupZone;
  xPct: number;
  yPct: number;
}

export interface BulletTimeState {
  current: TerminalBlock;
  stoppedIds: readonly string[];
  /** Bumps on every respawn so the bullets remount and fade back in. */
  round: number;
}
