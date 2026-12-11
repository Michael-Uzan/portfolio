import {
  ERA_PANEL_KIND,
  HIGHLIGHT_KIND,
  PROJECT_ERA,
  PROJECT_STATUS,
  PROJECT_TEAM,
  PROJECT_TILE_SIZE,
} from '@/consts/projects.consts';
import type { Project } from '@/types/projects.types';
import { hlidDetails } from './hlid.details';
import { PROJECT_IMAGES } from '../projects.images';

const IMAGES = PROJECT_IMAGES.hlid;

export const hlid: Project = {
  slug: 'hlid',
  name: 'HLID',
  year: 2026,
  era: PROJECT_ERA.ai,
  status: PROJECT_STATUS.local,
  kind: 'CLI tool',
  team: PROJECT_TEAM.solo,
  repoUrl: 'https://github.com/Michael-Uzan/hlid',
  pitch:
    'Points an AI at a codebase and gets back a security review where every claim cites real lines.',
  proofPoints: [
    'Found 10 of 12 known bugs in OWASP NodeGoat, a test app built full of them.',
    'Every claim is checked in code against lines the model actually read.',
  ],
  stack: ['TypeScript', 'Claude', 'Zod', 'Node.js'],
  tile: { image: IMAGES.tile, size: PROJECT_TILE_SIZE.big },
  card: { image: IMAGES.observation, mediaLabel: 'terminal · ~/hlid' },
  hero: {
    image: IMAGES.observation,
    gallery: [IMAGES.summary, IMAGES.nodegoat, IMAGES.observation, IMAGES.flow],
  },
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
    text: 'Ask an LLM to review code and you get confident claims with no proof, from an agent that could write or run anything.',
  },
  built: {
    title: 'What I built',
    features: [
      {
        name: 'Read-only agent',
        text: 'The model can only list folders and read files, using four tools it calls in a loop.',
      },
      {
        name: 'Grounded findings',
        text: 'A finding is rejected unless every line it cites was shown to the model, using a check in code.',
      },
      {
        name: 'Hard stops',
        text: 'Each run stops on time, steps, budget or repeated bad answers, using limits checked every step.',
      },
      {
        name: 'Full trace',
        text: 'Every model call, tool call and retry is logged, using a trajectory.jsonl file.',
      },
      {
        name: 'Typed report',
        text: 'The result is validated before it is written, using Zod schemas, then rendered to Markdown.',
      },
      {
        name: 'Any model',
        text: 'Works with Claude or any OpenAI-compatible model, even local ones, using one provider interface.',
      },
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
  eraPanel: {
    kind: ERA_PANEL_KIND.ai,
    text: 'I designed it before writing any code: the flow, the data shapes and all 13 functions, on one board. Then I built it with Claude Code. About 80% shipped as drawn, and every change from my design is written down with its reason.',
    bullets: [
      'A deterministic agent loop in Node: the model asks, my code decides what runs.',
      "Never trusting a model's answer: Zod validation, then retry with the exact error.",
      'Security and system prompts: read-only tools, safe paths, and repo files treated as untrusted (prompt injection).',
    ],
  },
  details: hlidDetails,
  /**
   * The real command (`npm run demo` runs the same entry on NodeGoat) and real progress lines from
   * `samples/nodegoat/trajectory.jsonl`, trimmed to the beats that tell the story.
   */
  replay: [
    '$ npm start -- --workspace targets/NodeGoat --out report.md',
    '[step 1] read_file {"path":"server.js"}',
    '[step 2] read_file {"path":"app/routes/research.js"}',
    '[step 3] read_file {"path":"app/data/user-dao.js"}',
    '  ✔ Recorded OBS-1, evidence verified against tool-8.',
    '  ✔ Recorded OBS-2, evidence verified against tool-10, tool-12.',
    '  ✔ Recorded OBS-3, evidence verified against tool-9, tool-5.',
    'stop: completed (Agent submitted a fully grounded report)',
    '5 observation(s), 5 steps, cost $0.1142',
  ],
};
