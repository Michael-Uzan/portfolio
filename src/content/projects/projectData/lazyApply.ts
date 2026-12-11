import {
  ERA_PANEL_KIND,
  PROJECT_ERA,
  PROJECT_STATUS,
  PROJECT_TEAM,
  PROJECT_TILE_SIZE,
} from '@/consts/projects.consts';
import type { Project } from '@/types/projects.types';
import { lazyApplyDetails } from './lazyApply.details';
import { projectShot } from '../projectShot';
import { PROJECT_IMAGES } from '../projects.images';

const aiEra = { era: PROJECT_ERA.ai, team: PROJECT_TEAM.solo } as const;
const { lazyApply: lazy } = PROJECT_IMAGES;

export const lazyApply: Project = {
  ...aiEra,
  slug: 'lazy-apply',
  name: 'lazy-apply',
  year: 2026,
  status: PROJECT_STATUS.local,
  kind: 'RAG engine',
  repoUrl: 'https://github.com/Michael-Uzan/lazy-apply',
  pitch: 'Tells you if you really fit a job, shows the proof, and writes the CV only when you do.',
  proofPoints: [
    'Every claim cites your own evidence, or the run fails.',
    'Code, not the model, decides the verdict.',
  ],
  stack: ['Python', 'Claude', 'Qdrant', 'LangGraph', 'RAG'],
  tile: { image: lazy.cvTile, size: PROJECT_TILE_SIZE.big },
  card: { image: lazy.setup, mediaLabel: 'terminal · ~/lazy-apply' },
  hero: { image: lazy.cvTile, gallery: [] },
  highlights: [
    projectShot(lazy.setup, 'Setup: store your evidence once'),
    projectShot(lazy.check, 'Check: does this posting fit?'),
    projectShot(lazy.compose, 'Compose: write the CV'),
    projectShot(lazy.cvShot, 'The one-page CV it wrote'),
  ],
  built: {
    title: 'What I built',
    features: [
      {
        name: 'Evidence store',
        text: 'Your career evidence is embedded once and searched per requirement, using Voyage and Qdrant.',
      },
      {
        name: 'Fit check',
        text: 'A posting is split into requirements and each is judged against your record, using Claude.',
      },
      {
        name: 'Verdict in code',
        text: 'SKIP, BORDERLINE or GENERATE comes from a pure function, using thresholds in config, never a prompt.',
      },
      {
        name: 'Cited claims',
        text: 'A claim that cites evidence that was never retrieved fails the run, using code checks.',
      },
      {
        name: 'One-page CV',
        text: 'Bullets are written, checked, laid out and trimmed to exactly one page, using LangGraph and WeasyPrint.',
      },
      {
        name: 'Facts never generated',
        text: 'Dates, titles and degrees are copied verbatim from your profile, using a validated profile.json.',
      },
      {
        name: 'Offline tests',
        text: '800+ tests run with no API key, using pytest and fake models.',
      },
    ],
  },
  diagram: {
    title: 'How it works',
    nodes: [
      { icon: '①', title: 'SETUP', text: 'Embed your evidence once and store it.' },
      {
        icon: '②',
        title: 'CHECK',
        text: 'Retrieve evidence per requirement; code decides the verdict.',
        never: 'never invents facts',
      },
      { icon: '③', title: 'COMPOSE', text: 'Write a one-page CV, every bullet checked by code.' },
    ],
  },
  eraPanel: {
    kind: ERA_PANEL_KIND.ai,
    text: 'I designed the whole system first, on one board: the data shapes, the indexing and check pipelines, the CV agent, even the cache keys. Claude Code built it phase by phase from that design, and 800+ tests hold it to my rules.',
    bullets: [
      'RAG end to end: splitting evidence into blocks, embedding them, searching a vector database.',
      'Writing prompts that return structured answers I can check.',
      'Designing a deterministic AI flow: the model judges and writes, code decides and verifies.',
    ],
  },
  details: lazyApplyDetails,
  /** Real runs on the committed sample candidate, from the repo's README. */
  replay: [
    '$ lazyapply fit roles/strong-match.txt',
    'verdict   GENERATE          coverage 100%    score 100/100',
    'strong    api_design  [must-have]',
    '          → ev_northwind__graphql-federation-across-four-services',
    '$ lazyapply fit roles/bad-match.txt',
    'verdict   SKIP              coverage 0%      score 0/100',
    'none      ee_ce_degree  [must-have]',
    '$ lazyapply cv roles/bad-match.txt',
    'error: the verdict is skip, so there is no CV to write',
  ],
};
