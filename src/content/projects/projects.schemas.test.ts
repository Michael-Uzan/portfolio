import { describe, expect, it } from 'vitest';
import { DETAIL_KIND, ERA_PANEL_KIND } from '@/consts/projects.consts';
import { projects } from './projects';
import { projectDetailSchema, projectsSchema } from './projects.schemas';

const FEATURE = { name: 'Live sync', text: 'See every change at once, using WebSockets.' };
const CODE_LINES_OVER = 25;

function firstProject() {
  const [first] = projects;
  if (!first) {
    throw new Error('no projects');
  }

  return first;
}

describe('project features', () => {
  it('rejects fewer than four features', () => {
    const first = firstProject();
    const broken = [
      { ...first, built: { title: 'What I built', features: [FEATURE, FEATURE, FEATURE] } },
    ];
    expect(projectsSchema.safeParse(broken).success).toBe(false);
  });

  it('every feature ends "using …" with its tech', () => {
    projects.forEach((project) => {
      project.built.features.forEach((feature) => {
        expect(feature.text, `${project.slug}: ${feature.name}`).toMatch(/\busing .+\.$/);
      });
    });
  });
});

describe('what it taught me', () => {
  it('rejects an era panel with only two points', () => {
    const first = firstProject();
    const broken = [{ ...first, eraPanel: { ...first.eraPanel, bullets: ['a', 'b'] } }];
    expect(projectsSchema.safeParse(broken).success).toBe(false);
  });

  it('rejects an AI panel without points', () => {
    const broken = [{ ...firstProject(), eraPanel: { kind: ERA_PANEL_KIND.ai, text: 'x' } }];
    expect(projectsSchema.safeParse(broken).success).toBe(false);
  });
});

describe('detail blocks', () => {
  it('rejects a table row with the wrong number of cells', () => {
    const table = { kind: DETAIL_KIND.table, title: 'API', columns: ['a', 'b'], rows: [['1']] };
    expect(projectDetailSchema.safeParse(table).success).toBe(false);
  });

  it('rejects a code block over 24 lines', () => {
    const code = Array.from({ length: CODE_LINES_OVER }, (_, i) => `line ${String(i)}`).join('\n');
    const block = { kind: DETAIL_KIND.code, title: 'Code', label: 'x.ts', code };
    expect(projectDetailSchema.safeParse(block).success).toBe(false);
  });

  it('accepts one block of each kind', () => {
    const blocks = [
      { kind: DETAIL_KIND.list, title: 'Flow', items: ['one', 'two'] },
      { kind: DETAIL_KIND.table, title: 'API', columns: ['a', 'b'], rows: [['1', '2']] },
      { kind: DETAIL_KIND.code, title: 'Entity', label: 'duck.ts', code: 'interface Duck {}' },
      {
        kind: DETAIL_KIND.facts,
        title: 'On AWS',
        items: [
          { label: 'Auth', value: 'Cognito' },
          { label: 'DB', value: 'DynamoDB' },
        ],
      },
      { kind: DETAIL_KIND.image, title: 'Design', image: '/design.webp', alt: 'A board' },
    ];
    blocks.forEach((block) => {
      expect(projectDetailSchema.safeParse(block).error?.issues).toBeUndefined();
    });
  });
});

describe('project pages', () => {
  it('every project has at least two detail blocks', () => {
    projects.forEach((project) => {
      expect(project.details?.length ?? 0, project.slug).toBeGreaterThanOrEqual(2);
    });
  });
});
