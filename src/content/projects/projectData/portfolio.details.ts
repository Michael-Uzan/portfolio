import { DETAIL_KIND } from '@/consts/projects.consts';
import type { ProjectDetail } from '@/types/projects.types';

/** From this repo: src/, e2e/, CLAUDE.md and .claude/rules. */
export const portfolioDetails: ProjectDetail[] = [
  {
    kind: DETAIL_KIND.code,
    title: 'Folders',
    label: 'src/',
    code: `src/
  app/          root layout, route error boundary
  routes/       route paths and route table
  pages/        lazy-loaded pages
  features/     one folder per section: home, about, journey,
                stackInvaders, projects, bulletTime, choosePill
  components/   shared pieces: MatrixRain, SectionShell, RabbitSeam,
                RainDecode, Footer, Terminal …
    ui/         shadcn primitives
  content/      site text + zod schemas
  config/       behavior and tuning (fps, spacing, breakpoints)
  consts/       values shown on the site (links, email, section ids)
  hooks/ utils/ types/   shared across the project
  lib/          third-party wrappers only (cn)
e2e/            Playwright specs (desktop, five phones, axe)
docs/superpowers/   design specs and plans`,
  },
  {
    kind: DETAIL_KIND.list,
    title: 'Quality',
    items: [
      'Tests: Vitest for utils, hooks, schemas and components; Playwright for real scrolling, on desktop and five phones.',
      'Accessibility: an axe scan in e2e, keyboard focus on everything, aria-live for changing text, a skip link.',
      'Phones: sizes follow screen height as well as width, so short and tall phones both fit.',
      'Rules: ESLint enforces the code style with zero warnings; Husky lints staged files before each commit.',
    ],
  },
  {
    kind: DETAIL_KIND.facts,
    title: 'How it holds together',
    items: [
      { label: 'Content', value: 'Every text and project checked by zod' },
      { label: 'Rain', value: 'One canvas for the whole page' },
      { label: 'Motion', value: 'GSAP, with a still version of everything' },
      { label: 'Routes', value: 'Home + one page per project' },
      { label: 'Hosting', value: 'Static, on Vercel' },
    ],
  },
];
