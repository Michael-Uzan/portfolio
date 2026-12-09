import lazyCheck from '@/assets/projects/lazy-apply/check.svg';
import lazyCompose from '@/assets/projects/lazy-apply/compose.svg';
import lazySetup from '@/assets/projects/lazy-apply/setup.svg';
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
import { draft, draftShots } from './projects.drafts';
import { hlid } from './projects.hlid';

const aiEra = { era: PROJECT_ERA.ai, team: PROJECT_TEAM.solo } as const;
const hero = { image: PLACEHOLDER_IMAGE, gallery: [] };

const portfolio: Project = {
  ...aiEra,
  slug: 'portfolio',
  name: 'This Portfolio',
  year: 2026,
  status: PROJECT_STATUS.here,
  kind: 'Website',
  repoUrl: 'https://github.com/Michael-Uzan/portfolio',
  pitch: draft('The site you are on: a scroll story with digital rain, a game and a terminal.'),
  proofPoints: [
    draft('Scroll-driven animation that respects reduced motion.'),
    draft('Tested with unit, e2e and axe checks.'),
  ],
  stack: ['React', 'TypeScript', 'Tailwind', 'GSAP', 'Vite'],
  tile: { image: PLACEHOLDER_IMAGE, size: PROJECT_TILE_SIZE.normal },
  card: { image: PLACEHOLDER_IMAGE, mediaLabel: 'portfolio · you are here' },
  hero,
  highlights: draftShots(
    'The home hero',
    'The career route',
    'Stack Invaders',
    'Choose your channel',
  ),
  built: { title: 'What I built', bullets: [draft('Every section, the rain and the page route.')] },
  eraPanel: { kind: ERA_PANEL_KIND.ai, text: draft('How AI helped build this site.') },
};

const lazyApply: Project = {
  ...aiEra,
  slug: 'lazy-apply',
  name: 'lazy-apply',
  year: 2026,
  status: PROJECT_STATUS.local,
  kind: 'RAG engine',
  repoUrl: 'https://github.com/Michael-Uzan/lazy-apply',
  pitch: draft(
    'Decides whether you fit a job, cites the evidence, and refuses to write a CV when you do not.',
  ),
  proofPoints: [
    draft('Every claim cites retrieved evidence.'),
    draft('Code, not the model, decides the verdict.'),
  ],
  stack: ['TypeScript', 'Claude', 'RAG', 'Qdrant', 'Voyage'],
  tile: { image: PLACEHOLDER_IMAGE, size: PROJECT_TILE_SIZE.big },
  card: { image: lazySetup, mediaLabel: 'lazy-apply · setup' },
  hero: { image: lazyCheck, gallery: [] },
  highlights: [
    { kind: HIGHLIGHT_KIND.shot, image: lazySetup, caption: 'Setup: store your evidence once' },
    { kind: HIGHLIGHT_KIND.shot, image: lazyCheck, caption: 'Check: does this posting fit?' },
    { kind: HIGHLIGHT_KIND.shot, image: lazyCompose, caption: 'Compose: write the CV' },
    { kind: HIGHLIGHT_KIND.shot, image: PLACEHOLDER_IMAGE, caption: draft('The verdict report') },
  ],
  built: { title: 'What I built', bullets: [draft('The fit engine and the CV composer.')] },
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
  eraPanel: { kind: ERA_PANEL_KIND.ai, text: draft('How AI helped build lazy-apply.') },
};

/** The three projects built with AI, oldest first. */
export const aiProjects: Project[] = [portfolio, lazyApply, hlid];
