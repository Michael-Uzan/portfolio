import { describe, expect, it } from 'vitest';
import { SECTION_SHELLS } from './sectionShell.config';

describe('SECTION_SHELLS', () => {
  it('gives every section its own eyebrow rabbit', () => {
    const rabbits = Object.values(SECTION_SHELLS).map((shell) => shell.eyebrowRabbit);

    expect(new Set(rabbits).size).toBe(rabbits.length);
  });
});
