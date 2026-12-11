import { describe, expect, it } from 'vitest';
import { TAP_HINT } from '@/config/bulletTime.config';
import { tapHintLabels } from '@/content/bulletTime';
import { GROUPS } from './bulletGroups';
import { tapHintTarget } from './tapHint.utils';

function groupId(slot: number): string {
  return GROUPS[slot]?.id ?? '';
}

const firstId = groupId(TAP_HINT.slotIndex);
const secondId = groupId(TAP_HINT.secondSlotIndexes[0]);
const spareId = groupId(TAP_HINT.secondSlotIndexes[1]);

describe('tapHintTarget', () => {
  it('first points at the top center cluster', () => {
    expect(tapHintTarget(0, [], GROUPS)).toEqual({
      groupId: firstId,
      label: tapHintLabels.first,
    });
  });

  it('gives no first hint if that cluster is already stopped', () => {
    expect(tapHintTarget(0, [firstId], GROUPS)).toBeNull();
  });

  it('after one stop asks to click again', () => {
    expect(tapHintTarget(1, [firstId], GROUPS)).toEqual({
      groupId: secondId,
      label: tapHintLabels.again,
    });
  });

  it('moves the second hint to the spare cluster if the preferred one is stopped', () => {
    expect(tapHintTarget(1, [secondId], GROUPS)).toEqual({
      groupId: spareId,
      label: tapHintLabels.again,
    });
  });

  it('stops hinting after two stops', () => {
    expect(tapHintTarget(2, [], GROUPS)).toBeNull();
  });
});
