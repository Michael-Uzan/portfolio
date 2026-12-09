import {
  ERA_PANEL_KIND,
  HIGHLIGHT_KIND,
  PLACEHOLDER_IMAGE,
  PROJECT_ERA,
  PROJECT_STATUS,
  PROJECT_TEAM,
  PROJECT_TILE_SIZE,
} from '@/consts/projects.consts';
import type { Project } from '@/types/projects.types';
import { draft } from './projects.drafts';

export const hlid: Project = {
  slug: 'hlid',
  name: 'HLID',
  year: 2026,
  era: PROJECT_ERA.ai,
  status: PROJECT_STATUS.local,
  kind: 'CLI tool',
  team: PROJECT_TEAM.solo,
  repoUrl: 'https://github.com/Michael-Uzan/hlid',
  pitch: draft(
    'A read-only LLM agent that writes a security review of a codebase, citing the lines it read.',
  ),
  proofPoints: [
    'Found 10 of 12 known bugs in OWASP NodeGoat, a test app built full of them.',
    'Every claim is checked in code against lines the model actually read.',
  ],
  stack: ['TypeScript', 'Claude', 'Zod', 'Node.js'],
  tile: { image: PLACEHOLDER_IMAGE, size: PROJECT_TILE_SIZE.big },
  card: { image: PLACEHOLDER_IMAGE, mediaLabel: 'terminal · npm run demo' },
  hero: { image: PLACEHOLDER_IMAGE, gallery: [] },
  highlights: [
    { kind: HIGHLIGHT_KIND.stat, value: 28, suffix: ' s', label: 'to review a whole codebase' },
    { kind: HIGHLIGHT_KIND.stat, value: 0.11, prefix: '$', label: 'for the full review' },
    {
      kind: HIGHLIGHT_KIND.stat,
      value: 10,
      suffix: ' of 12',
      label: 'known vulnerabilities caught in OWASP NodeGoat, a test app built full of them',
    },
    { kind: HIGHLIGHT_KIND.stat, value: 0, label: 'files written or run. It only reads.' },
  ],
  problem: {
    title: 'The problem',
    text: draft('Asking an LLM to review code gets confident claims with no proof.'),
  },
  built: {
    title: 'What I built',
    bullets: [
      draft('An agent loop with four tools and hard limits on time, steps and budget.'),
      draft('A check that every claim cites lines the model really read.'),
    ],
  },
  diagram: {
    title: 'How it works',
    nodes: [
      {
        icon: '🧠',
        title: 'THE MODEL',
        text: 'Decides what to read next and calls tools.',
        never: 'never touches disk',
      },
      {
        icon: '⚙️',
        title: 'HLID',
        text: 'Runs the loop and validates every call, path, budget and claim.',
        never: 'never trusts the model',
      },
      {
        icon: '📁',
        title: 'THE REPO',
        text: 'Gets read. Even its README is untrusted.',
        never: 'never written to or run',
      },
    ],
  },
  eraPanel: { kind: ERA_PANEL_KIND.ai, text: draft('How AI helped build HLID.') },
};
