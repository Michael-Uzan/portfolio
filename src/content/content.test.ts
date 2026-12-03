import { describe, expect, it } from 'vitest';
import { journey } from './journey';
import { profile } from './profile';
import { terminalLines } from './terminal';
import { journeySchema } from './journey.schemas';
import { profileSchema } from './profile.schemas';
import { terminalLinesSchema } from './terminal.schemas';
import { BULLET_TERMINAL } from '@/config/bulletTime.config';
import { introBlock, terminalBlocks } from './bulletTime';
import { terminalBlocksSchema } from './bulletTime.schemas';
import { stack } from './stack';
import { stackSchema } from './stack.schemas';

const station = {
  id: 'sample',
  year: 2020,
  kind: 'role',
  title: 'Developer',
  org: 'Acme',
  summary: 'Built things.',
} as const;

describe('journey content', () => {
  it('passes the journey schema', () => {
    const result = journeySchema.safeParse(journey);
    expect(result.error?.issues).toBeUndefined();
  });

  it('rejects duplicate ids', () => {
    expect(journeySchema.safeParse([station, station]).success).toBe(false);
  });

  it('rejects stations out of chronological order', () => {
    const later = { ...station, id: 'later', year: 2021 };
    expect(journeySchema.safeParse([later, station]).success).toBe(false);
  });

  it('rejects an unknown station kind', () => {
    expect(journeySchema.safeParse([{ ...station, kind: 'hobby' }]).success).toBe(false);
  });

  it.each(['course', 'award'])('rejects the removed station kind %s', (kind) => {
    expect(journeySchema.safeParse([{ ...station, kind }]).success).toBe(false);
  });
});

describe('profile content', () => {
  it('passes the profile schema', () => {
    expect(profileSchema.safeParse(profile).success).toBe(true);
  });
});

describe('terminal content', () => {
  it('passes the terminal schema', () => {
    expect(terminalLinesSchema.safeParse(terminalLines).success).toBe(true);
  });

  it('allows blank spacing lines', () => {
    expect(terminalLinesSchema.safeParse(['a', '', 'b']).success).toBe(true);
  });

  it.each([[[]], [['', '  ']]])('rejects content with no text: %j', (lines) => {
    expect(terminalLinesSchema.safeParse(lines).success).toBe(false);
  });
});

describe('bullet time content', () => {
  it('passes the block schema', () => {
    expect(terminalBlocksSchema.safeParse(terminalBlocks).success).toBe(true);
  });

  it('rejects duplicate block ids', () => {
    const block = { id: 'a', lines: ['hi'] };

    expect(terminalBlocksSchema.safeParse([block, block]).success).toBe(false);
  });

  it('rejects a block with no text', () => {
    expect(terminalBlocksSchema.safeParse([{ id: 'a', lines: ['', ' '] }]).success).toBe(false);
  });

  it.each([introBlock, ...terminalBlocks].map((block) => [block.id, block] as const))(
    'block %s fits the terminal once long lines wrap',
    (_id, block) => {
      const rows = block.lines.reduce(
        (total, line) => total + Math.max(1, Math.ceil(line.length / BULLET_TERMINAL.maxLineChars)),
        0,
      );

      expect(rows).toBeLessThanOrEqual(BULLET_TERMINAL.maxLines);
    },
  );

  it.each([introBlock, ...terminalBlocks].map((block) => [block.id, block] as const))(
    'block %s is all lowercase',
    (_id, block) => {
      expect(block.lines.filter((line) => line !== line.toLowerCase())).toEqual([]);
    },
  );

  it.each(terminalBlocks.map((block) => [block.id, block] as const))(
    'block %s starts with a prompt line',
    (_id, block) => {
      expect(block.lines[0]).toMatch(/^\$ \S/);
    },
  );
});

const tech = {
  name: 'React',
  label: 'React',
  category: 'frontend',
  color: '#61dafb',
  sprite: 'a',
} as const;

describe('stack content', () => {
  it('passes the stack schema', () => {
    const result = stackSchema.safeParse(stack);
    expect(result.error?.issues).toBeUndefined();
  });

  it('has 29 techs', () => {
    expect(stack).toHaveLength(29);
  });

  it('rejects duplicate names', () => {
    expect(stackSchema.safeParse([tech, tech]).success).toBe(false);
  });

  it('rejects a bug label longer than 8 characters', () => {
    expect(stackSchema.safeParse([{ ...tech, label: 'Microservices' }]).success).toBe(false);
  });

  it('rejects an unknown category', () => {
    expect(stackSchema.safeParse([{ ...tech, category: 'devops' }]).success).toBe(false);
  });

  it('rejects a color that is not #rrggbb', () => {
    expect(stackSchema.safeParse([{ ...tech, color: 'red' }]).success).toBe(false);
  });
});
