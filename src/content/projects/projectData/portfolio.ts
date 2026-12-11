import {
  ERA_PANEL_KIND,
  PROJECT_ERA,
  PROJECT_STATUS,
  PROJECT_TEAM,
  PROJECT_TILE_SIZE,
} from '@/consts/projects.consts';
import type { Project } from '@/types/projects.types';
import { portfolioDetails } from './portfolio.details';
import { projectShot } from '../projectShot';
import { PROJECT_IMAGES } from '../projects.images';

const aiEra = { era: PROJECT_ERA.ai, team: PROJECT_TEAM.solo } as const;
const { portfolio: site } = PROJECT_IMAGES;

export const portfolio: Project = {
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
    features: [
      {
        name: 'Digital rain',
        text: 'One canvas of rain behind the whole page, recoloured per section, using the Canvas API.',
      },
      {
        name: 'Scroll story',
        text: 'Sections decode, fade and pass a white rabbit down the page, using GSAP ScrollTrigger.',
      },
      {
        name: 'Stack Invaders',
        text: 'Click or tap the bugs to shoot them and unlock my stack, using React and CSS animation.',
      },
      {
        name: 'Project pages',
        text: 'A replay, count-up stats and a live diagram per project, using React Router routes.',
      },
      {
        name: 'Still when asked',
        text: 'Every animation has a still version, using the prefers-reduced-motion setting.',
      },
      {
        name: 'Checked on phones',
        text: 'Every change is tested on five phone sizes, using Playwright and an axe scan.',
      },
    ],
  },
  eraPanel: {
    kind: ERA_PANEL_KIND.ai,
    text: 'The idea, the story and the look are mine. Before any code I chose the stack, the folder structure, how types are organised, ESLint and testing, and wrote them down as rules in .claude. Claude Code wrote most of the code inside those rules, from a spec and plan per feature, and nothing shipped before I saw it on screen.',
    bullets: [
      'AI writes better code when the rules are written down first.',
      'Specs and plans before code keep a big build on track.',
      "Tests, lint and screenshots are how I trust code I didn't type.",
    ],
  },
  details: portfolioDetails,
};
