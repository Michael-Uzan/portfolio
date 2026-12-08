import { describe, expect, it } from 'vitest';
import { choosePill } from './choosePill';
import { choosePillSchema } from './choosePill.schemas';

describe('choose-pill content', () => {
  it('passes the choose-pill schema', () => {
    const result = choosePillSchema.safeParse(choosePill);
    expect(result.error?.issues).toBeUndefined();
  });

  it('rejects an email preset without a subject', () => {
    const broken = {
      ...choosePill,
      presets: { ...choosePill.presets, role: { ...choosePill.presets.role, subject: ' ' } },
    };
    expect(choosePillSchema.safeParse(broken).success).toBe(false);
  });

  it('rejects a movie line with an unclosed ** mark', () => {
    const broken = {
      ...choosePill,
      pills: { ...choosePill.pills, red: { ...choosePill.pills.red, line: 'the **red pill' } },
    };
    expect(choosePillSchema.safeParse(broken).success).toBe(false);
  });
});
