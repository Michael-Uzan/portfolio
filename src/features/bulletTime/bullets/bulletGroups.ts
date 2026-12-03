import { BULLET_GROUP, GROUP_SLOTS } from '@/config/bulletTime.config';
import { createSeededRandom } from '@/utils/random.utils';
import { createGroups } from './bulletGroups.utils';

export const GROUPS = createGroups(GROUP_SLOTS, createSeededRandom(BULLET_GROUP.layoutSeed));
