import type { BULLET_ACTION } from './bulletTime.consts';

export type BulletTimeAction =
  { type: typeof BULLET_ACTION.stop; id: string } | { type: typeof BULLET_ACTION.respawn };
