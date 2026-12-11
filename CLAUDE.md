# Portfolio

Personal portfolio of Michael Uzan, projects first. One home page plus a page per project (`/projects/:slug`),
static, deployed on Vercel. Home sections in order: Home hero, Projects, Who am I?, Journey, Stack Invaders,
Bullet time, Choose a pill, footer. Matrix theme: digital rain runs behind the whole page, and a white rabbit
falls through the gaps between sections. What each section does: [README](README.md#whats-inside).

## Stack

Vite · React 19 · TypeScript (strict) · Tailwind CSS 4 · shadcn/ui (`cva`, `cn`, radix-ui) ·
GSAP + `@gsap/react` (ScrollTrigger) · zod 4 · react-router 8 · Vitest + Testing Library ·
Playwright + axe · ESLint 9 (flat) + Prettier · pnpm · Husky + lint-staged.

## Structure

```
src/
  app/          root layout, route error boundary
  routes/       route paths (consts), route table (config), router tests
  pages/        lazy-loaded pages
  features/     feature folders (home/, about/, bulletTime/, stackInvaders/, projects/, journey/, choosePill/) — components, hooks, local types/utils
  components/   shared components; ui/ = shadcn primitives
  hooks/        shared hooks
  content/      site content + zod schemas (projects in content/projects/)
  config/       behavior/tuning values (spacing, fps, breakpoints)
  consts/       values shown on the site (links, email)
  types/        types shared across the project
  utils/        pure shared functions
  lib/          third-party wrappers only
  test/         test setup and mocks
e2e/            Playwright specs
docs/superpowers/  specs and plans
```

## Commands

```
pnpm dev            dev server
pnpm lint           ESLint, zero warnings
pnpm typecheck      tsc -b
pnpm test           Vitest (unit + component)
pnpm test:coverage  Vitest with coverage report in coverage/
pnpm knip           unused files, exports and dependencies (CI fails on any)
pnpm test:e2e       Playwright (builds + previews)
pnpm test:mobile    five-phone fit check + screenshots in test-results/mobile/
pnpm build          production build
pnpm format         Prettier write
```

Run lint, typecheck and test before every commit (the pre-commit hook lints staged files).

## Rules

- [Code style](.claude/rules/code-style.md)
- [Naming & structure](.claude/rules/naming-structure.md)
- [React & UI](.claude/rules/react-ui.md)
- [Workflow](.claude/rules/workflow.md)
