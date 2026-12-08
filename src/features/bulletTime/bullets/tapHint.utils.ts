import { TAP_HINT } from '@/config/bulletTime.config';
import { tapHintLabels } from '@/content/bulletTime';
import type { GroupSpec } from '@/types/bulletTime.types';
import type { TapHintTarget } from './tapHint.types';

/** Which cluster to hint and with what words, after `stopsEver` stops. Null once the visitor has the idea. */
export function tapHintTarget(
  stopsEver: number,
  stoppedIds: readonly string[],
  groups: readonly GroupSpec[],
): TapHintTarget | null {
  const steps = [
    { slots: [TAP_HINT.slotIndex], label: tapHintLabels.first },
    { slots: TAP_HINT.secondSlotIndexes, label: tapHintLabels.again },
  ];
  const step = steps[stopsEver];
  if (!step) {
    return null;
  }
  const groupId = step.slots
    .map((slot) => groups[slot]?.id)
    .find((id) => id !== undefined && !stoppedIds.includes(id));

  return groupId ? { groupId, label: step.label } : null;
}
