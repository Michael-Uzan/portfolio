import {
  ERA_PANEL_KIND,
  PROJECT_ERA,
  PROJECT_STATUS,
  PROJECT_TEAM,
  PROJECT_TILE_SIZE,
} from '@/consts/projects.consts';
import type { Project } from '@/types/projects.types';
import { projectShot } from './projectShot';
import { hlid } from './projects.hlid';
import { PROJECT_IMAGES } from './projects.images';

const aiEra = { era: PROJECT_ERA.ai, team: PROJECT_TEAM.solo } as const;
const { portfolio: site, lazyApply: lazy } = PROJECT_IMAGES;

const portfolio: Project = {
  ...aiEra,
  slug: 'portfolio',
  name: 'This Portfolio',
  year: 2026,
  status: PROJECT_STATUS.here,
  kind: 'Website',
  repoUrl: 'https://github.com/Michael-Uzan/portfolio',
  pitch:
    "The site you're on: my career as a scroll story, with digital rain, a game and a terminal.",
  proofPoints: [
    'Every animation has a still version for reduced motion.',
    'Each change is checked on five phone sizes before it ships.',
  ],
  stack: ['React', 'TypeScript', 'Tailwind', 'GSAP', 'Vite'],
  tile: { image: site.tile, size: PROJECT_TILE_SIZE.normal },
  card: { image: site.card, mediaLabel: 'portfolio · you are here' },
  hero: { image: site.hero, gallery: [] },
  highlights: [
    projectShot(site.bulletTime, 'Freeze the bullets'),
    projectShot(site.hero, 'The home screen'),
    projectShot(site.invaders, 'Stack Invaders'),
    projectShot(site.pills, 'Choose your channel'),
  ],
  built: {
    title: 'What I built',
    bullets: [
      'One canvas of digital rain behind the whole page, recoloured per section.',
      'Stack Invaders: shoot the bugs to unlock my stack.',
      'Project pages with a terminal replay, count-up stats and a live diagram.',
    ],
  },
  eraPanel: {
    kind: ERA_PANEL_KIND.ai,
    text: 'The idea, the structure and the look are mine: the Matrix story, the white rabbit, every section. Claude Code wrote most of the code with me, from a written spec and plan per feature, and nothing shipped before I saw it on screen.',
  },
};

const lazyApply: Project = {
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
    bullets: [
      'A fit engine that splits a posting into requirements and checks each against your record.',
      'A CV writer that checks every bullet and trims the page to exactly one.',
      '800+ tests that run offline, with no API key.',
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
  },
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

/** The three projects built with AI, oldest first. */
export const aiProjects: Project[] = [portfolio, lazyApply, hlid];
