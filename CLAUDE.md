# Portfolio

Personal portfolio of Michael Uzan, projects first: a home hero (portrait, auto-typing terminal);
"Pick a program to load" (8 projects orbiting a
spinning binary hub, typed by hand → built with AI; hover/focus opens a side card, a tap opens a bottom sheet, and
"More details" goes to `/projects/:slug`: a page with a demo video, terminal replay or screenshot hero (‹ › arrows step through it and the screenshot tiles; "Back to the video" only when the main view is a video or replay), count-up highlights, the stack,
a feature list (each with its tech), the era panel, a flowing diagram, per-project detail blocks (lists, tables, code, facts, pictures) and a rain load-in; Back returns to the same scroll spot); a read-only "Who am I?" section (text and three cards, uncovered by decode rain like the projects; animations replay on each visit; no controls);
"Decode my career path", a straight-line route down the page where the landed rabbit walks from station to station and the path it passed turns into binary;
"Stack Invaders" (shoot bugs labeled with my stack to unlock it); "bullet time" (Neo photo, clusters of bullets
you click to make a terminal print about me); and "Choose your channel" (red pill: email me from a draft; blue pill:
share the site; picking one flashes and bursts the pill into code, then opens a card in its colour).
Digital rain runs behind the whole page: dense in the home hero, a few faint streams down every section, and red on
the left / blue on the right behind the pills (a rain band).
Down the rabbit hole: content sections share a `SectionShell` (heading with a tiny rabbit, a different animation per section, scroll-out
fade to black); black `RabbitSeam` gaps between them where the white rabbit falls, landing in the seam before Journey, where the route rabbit takes over;
and small gray rabbits now and then in the section rain.
A green glass footer closes the page: white-rabbit back-to-top, a quote that decodes out of the rain and bends like a spoon on hover/tap, short section nav (smooth scroll; under Projects a list of project pages, AI first: a chevron disclosure on phones, always open on desktop), contact links, copy-email, repo link, typed sign-off.
One home page plus a page per project, static, deployed on Vercel.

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
