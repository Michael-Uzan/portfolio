# Projects Section + Project Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a "PICK A PROGRAM TO LOAD" constellation section after Stack Invaders (8 project tiles wired by binary spokes to a count hub, hover/tap card) and a lazy `/projects/:slug` page per project.

**Architecture:** One zod-validated content file drives both the section and the page. The section is a `SectionShell` section in `src/features/projects/`; tile positions are percent spots from config inside a max-width strip, proven non-overlapping by a unit test. The page is a lazy route under `RootLayout` (rain + footer for free) built from small feature components; shared pieces (binary glyphs, `CountUp`) move to global folders on gaining a second consumer.

**Tech Stack:** React 19, TypeScript strict, Tailwind 4, shadcn `Button`, GSAP via `useGSAP`, zod 4, react-router 8, Vitest + Testing Library, Playwright + axe.

**Spec:** `docs/superpowers/specs/2026-12-09-projects-section-design.md` (read it first; mockups in `.superpowers/brainstorm/13139-1796824130/content/layout-v4.html` and `project-page.html`).

## Global Constraints

- Branch `feat/projects-section` (exists). **Do not commit per task.** Project rule: never commit before the user has seen the result. Tasks end in a green check; commits happen only at the three checkpoints, after user approval.
- Each check: `pnpm lint && pnpm typecheck && pnpm test` (zero warnings). UI checkpoints also: `pnpm build && pnpm test:e2e`, plus the `mobile-check` skill (5 phones, look at every screenshot).
- Follow `.claude/rules/*`: arrow consts for JSX, function declarations for utils/hooks, ternary-with-`null` (never `&&`), braces always, blank line before `return`, no single-letter names, files ≤ 200 lines (tests ≤ 300), no magic values (tuning → `src/config/projects.config.ts`, text → content/consts), `.utils.ts` = functions only, types in `.types.ts`, content types via `z.infer`.
- Feature folder `src/features/projects/` with subfolders `constellation/`, `card/`, `page/`, `replay/`; section component `ProjectsSection.tsx` at the root; no barrels.
- Clickables are `Button` (`@/components/ui/button`); custom hover bg needs its `dark:hover:` twin.
- Rain: no `isolate`, no opaque section bg; overlays below `z-30`; veil `z-20`.
- Motion through `useGSAP` (scope + `revertOnUpdate`) or CSS; pause off-screen (`useInView`) and when the tab is hidden; `usePrefersReducedMotion()` → static: no spin, no flow, no tilt animation, no load bar.
- Actions fire on `click`, never `pointerdown`.
- Copy rules: proof points are wins; never "10/12" without the label "known vulnerabilities caught in OWASP NodeGoat, a test app built full of them".
- Exact strings: eyebrow `// my projects`; title `PICK A PROGRAM TO LOAD`; intro desktop `Five years of things I built: {typed line by line} at first, now {built alongside AI}. Hover a program to load it.`; intro touch `Five years of things I built: {typed by hand} at first, now {built with AI}. Tap one to load it.` (braced phrases green); footer label `Projects`; page eyebrow `// program loaded`; back link `← Back to projects`; era panels `✦ // BUILT WITH AI` / `HOW AI HELPED` and `⌨ // BUILT BEFORE AI` / `WHAT IT TAUGHT ME` with first line `Every line typed by hand, {year}.`; retired status `Server retired · screenshots & code remain`.
- Hover vs tap: `HOVER_QUERY = '(hover: hover) and (pointer: fine)'` decides open-on-hover; placement by `DESKTOP_QUERY` (≥768px side card, below = bottom sheet).

## Review Focus

1. Touch device at desktop width (iPad landscape): card must open on tap, never need hover → test in Task 5.
2. Keyboard only: Tab reaches each tile, focus opens the card, Tab moves into its links, Esc closes and returns focus to the tile → test in Task 5.
3. Short phone (390×660) and ultrawide (2560): no tile overlaps another tile or the hub, none leaves the strip → test in Task 3.
4. Direct load of `/projects/hlid`, then "Back to projects" → lands on `#projects`, not on the page top or a blank history entry → e2e in Task 12.
5. Replay/video off-screen or tab hidden keeps running and burning CPU → test in Task 10 (pauses when not in view).

---

### Task 1: Project content model

**Files:**
- Create: `src/content/projects.schemas.ts`, `src/content/projects.ts`, `src/content/projects.test.ts`, `src/consts/projects.consts.ts`, `src/assets/projects/placeholder.webp` (dark green 1280×800 placeholder)
- Modify: `src/content/content.test.ts` only if it lists all content modules

**Interfaces:**
- Produces: `projectsSchema`, `projects: Project[]` (chronological), types `Project`, `ProjectHighlight`, `ProjectDiagram` (all `z.infer`, exported from `src/types/projects.types.ts`); consts `PROJECT_ERA = { hand, ai }`, `PROJECT_STATUS = { live, retired, here, local }`, `PROJECT_TEAM = { solo, team }`, `HIGHLIGHT_KIND = { stat, shot }`, `PLACEHOLDER_IMAGE` (the placeholder import), `PLACEHOLDER_MARK = 'PLACEHOLDER'`.

Schema fields (per spec "Content model"): `slug` (kebab), `name`, `year` (int 2015–2030), `era`, `status`, `kind` (e.g. "CLI tool"), `team`, `credit?`, `repoUrl` (url), `liveUrl?` (url), `demoLogin? {user, password}`, `pitch`, `proofPoints` (tuple of 2), `stack` (1–6), `tile {image, size: 'big'|'normal'}`, `card {image, mediaLabel}`, `hero {image, gallery: image[]}`, `highlights` (exactly 4, discriminated union `{kind:'stat', value:number, prefix?, suffix?, label}` | `{kind:'shot', image, caption}`), `problem? {title, text}`, `built {title, bullets (1–3)}`, `diagram? {title, nodes (2–4) [{icon, title, text, never?}]}`, `eraPanel` (`{kind:'ai', text}` | `{kind:'hand', bullets (2–3)}`), `replay?: string[]`.

- [ ] **Step 1: Write the failing tests** in `projects.test.ts`:
  - `passes the projects schema` → `projectsSchema.safeParse(projects).error?.issues` is `undefined`.
  - `holds exactly the 8 projects in order` → slugs equal `['duck-shop','memory-game','aws-todo','trello-clone','pokedex','portfolio','lazy-apply','hlid']`.
  - `has unique slugs`, `has years in ascending order`.
  - `retired projects have no live link` → every `status === retired` has `liveUrl === undefined`.
  - `era panel matches era` → `era === ai` ⇔ `eraPanel.kind === 'ai'`.
  - `rejects a third proof point` (broken copy → `success === false`).
  - `describe.runIf(process.env.CI)('release content')` → `JSON.stringify(projects)` does not contain `PLACEHOLDER_MARK` and no image equals `PLACEHOLDER_IMAGE`. (Green locally while drafting; CI blocks the merge until real content is in — spec decision 1a.)
- [ ] **Step 2:** `pnpm vitest run src/content/projects.test.ts` → FAIL (module missing).
- [ ] **Step 3:** Write the schema and `projects.ts`. Facts per the spec table (years, eras, statuses, URLs from `gh repo list`, AWS demo login `junior` / `12345678`, Trello `team`, credit `Team project, Coding Academy`, no `liveUrl`). Draft pitch / proof points / built bullets / hand-panel bullets from each repo README, each prefixed `PLACEHOLDER: ` so the user can spot drafts. hlid uses the spec's four stats (28 s, $0.11, 10 of 12 + exact label, 0) and the three-actor diagram from its README; lazy-apply diagram = Setup → Check → Compose, and its README diagram SVGs (`../lazy-apply/docs/diagrams/*-dark.svg`) copied to `src/assets/projects/lazy-apply/` as highlight shots. AI `eraPanel.text = 'PLACEHOLDER: …'`. Images → `PLACEHOLDER_IMAGE` until user media arrives.
- [ ] **Step 4:** Run the test → PASS. Run the check.

### Task 2: Shared binary glyphs

**Files:**
- Create: `src/config/binary.config.ts`, `src/utils/binary.utils.ts`, `src/utils/binary.utils.test.ts`
- Modify: `src/config/journey.config.ts` (remove `BINARY`), `src/features/journey/route/route.utils.ts` (remove `binaryDigits`), `src/features/journey/path/route.styles.ts`, Journey importers; move the existing `binaryDigits` tests

**Interfaces:**
- Produces: `BINARY` (same values: `fontPx 14, charPx 7, glow`) from `@/config/binary.config`; `binaryDigits(count: number): string` from `@/utils/binary.utils`; `BINARY_STYLE` moves to `src/config/binary.config.ts` as a derived value.

- [ ] **Step 1:** Move the `binaryDigits` tests to `binary.utils.test.ts`, importing from the new path → FAIL.
- [ ] **Step 2:** Move the code; update Journey imports. `pnpm test` → all PASS, Journey tests unchanged.

### Task 3: Constellation config and layout math

**Files:**
- Create: `src/config/projects.config.ts`, `src/features/projects/constellation/layout.utils.ts`, `layout.utils.test.ts`, `constellation.types.ts`

**Interfaces:**
- Consumes: `projects` (Task 1), `DESKTOP_MIN_WIDTH`.
- Produces:
  - Config: `PROJECTS_STRIP = { maxWidthPx, phoneAspect, desktopAspect }`; `PROJECT_SPOTS: Record<Layout, Record<slug, {xPct, yPct, tiltDeg}>>` for `phone | desktop` (tablet uses desktop spots in a narrower strip); `TILE_WIDTH = { phone: {big, ai, hand}, desktop: {…} }` (desktop 160/130/108, phone 118/96/88 from the mockup); `HUB = { desktopPx: 220, phonePx: 144, ringSpinS: 60 }`; `SPOKE = { bend: 0.18, flowS: 4, hotFlowS: 1.5 }`; `FOCUS = { scale: 1.12, dimOpacity: 0.3 }`; `CARD = { widthPx: 300, gapPx: 16 }`; `HOVER_QUERY`; `PROJECTS_FADE = SCROLL_FADE`.
  - `layoutFor(viewportWidth: number): Layout`
  - `stripSize(viewportWidth: number, viewportHeight: number): {width, height}` (height-aware: min of aspect height and a share of the viewport height, per the phones rule)
  - `tileBox(slug: string, layout: Layout, strip: Size): Box` (centre from spot %, width from `TILE_WIDTH` by era/size, height = width × 0.84 incl. frame + caption)
  - `hubBox(layout, strip): Box`
  - `spokePath(from: Point, to: Point, bend: number): string` (quadratic `M…Q…`, control point offset perpendicular by `bend`)
  - `cardSide(tile: Box, strip: Size, cardWidth: number): 'left' | 'right'` (side with room; right unless it overflows)

- [ ] **Step 1: Failing tests:**
  - For viewports `[[320,568],[390,660],[390,880],[768,1024],[1280,800],[1440,900],[2560,1440]]`: `keeps tiles apart, off the hub and inside the strip at {w}×{h}` → pairwise `!intersects(a,b)`, `!intersects(tile, hub)`, every box within `0..strip`.
  - `spokePath` returns a string starting `M{x},{y} Q` and ending at the hub centre.
  - `cardSide` returns `'left'` for a tile whose right edge + gap + card width exceeds the strip.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement; tune `PROJECT_SPOTS` until the test passes (start from the mockup positions in the spec's layout-v4). **Step 4:** Run → PASS; check.

### Task 4: Section render (static)

**Files:**
- Create: `src/features/projects/ProjectsSection.tsx`, `ProjectsSection.test.tsx`, `constellation/Constellation.tsx`, `constellation/ProjectTile.tsx`, `constellation/Hub.tsx`, `constellation/Spokes.tsx`, `constellation/BinaryRing.tsx`, `constellation/Intro.tsx`, `projects.styles.ts`, `projects.consts.ts` (feature-local labels), `constellation/useStripSize.ts`
- Modify: `src/consts/sections.consts.ts` (`SECTION_IDS.projects = 'projects'`, `SECTION_HEADINGS.projects = { id: 'projects-title', eyebrow: '// my projects', title: 'PICK A PROGRAM TO LOAD' }`), `src/config/sectionShell.config.ts` (`projects`: shell, hop, both, `PROJECTS_FADE`), `src/pages/HomePage.tsx` (Stack Invaders → `RabbitSeam fall` → `ProjectsSection` → `RabbitSeam fall` → Bullet Time), `src/components/Footer/footer.consts.ts` (`{ label: 'Projects', sectionId: SECTION_IDS.projects }` after Stack invaders) + its test.

**Interfaces:**
- Consumes: Tasks 1–3 (`binaryDigits` for spoke/ring glyphs).
- Produces: `ProjectTile` props `{ project: Project; box: Box; focused: boolean; dimmed: boolean; onOpen(slug): void; onHover?(slug|null): void; tileRef }` (a `Button` ghost/none, `aria-haspopup="dialog"`, `aria-expanded`); `Constellation` props `{ focusedSlug: string|null; onOpen(slug); onHover(slug|null) }`.

- [ ] **Step 1: Failing tests** (`ProjectsSection.test.tsx`): heading level 2 `PICK A PROGRAM TO LOAD`; 8 buttons named by project name; hub shows `8`, `PROJECTS`, `2021 → 2026` (derived from content); intro text present; retired tile has text `SIGNAL LOST`; footer nav test expects `Projects` between `Stack invaders` and `Bullet time`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. Spokes/ring are one `aria-hidden` SVG of `<textPath>` glyphs (`binaryDigits`), AI spokes brighter. Hub: radial disc, no outline. Tiles: frame, photo 16:10 (greyscale for hand), name, `year · ✦ with AI | ⌨ by hand`, tilt from config. Intro picks text by `HOVER_QUERY`. **Step 4:** Run → PASS; check.

### Task 5: Card, focus and sheet

**Files:**
- Create: `card/ProjectCard.tsx`, `card/CardPopover.tsx`, `card/CardSheet.tsx`, `card/useProjectFocus.ts`, `card/useProjectFocus.utils.ts`, `card/card.test.tsx`, `card/useProjectFocus.utils.test.ts`
- Modify: `ProjectsSection.tsx` (wire focus)

**Interfaces:**
- Consumes: `cardSide`, `CARD`, `HOVER_QUERY`, `DESKTOP_QUERY`, `ROUTES.project` (Task 7 adds it; use `projectPath(slug: string): string` from `src/routes/routes.utils.ts`, created here).
- Produces: `useProjectFocus(): { focusedSlug; open(slug, via: FocusVia); close(); hover(slug|null) }` with `FOCUS_VIA = { hover, focus, click }`; `ProjectCard` props `{ project; headingId }`.

Behaviour (spec "Card"): fine pointer → hover or focus opens, leaving both tile and card closes (short grace from config); otherwise click opens. ≥768px → `CardPopover` beside the tile (`cardSide`); below → `CardSheet` (`role="dialog"`, `aria-modal`, focus moves in, Esc / outside tap / swipe-down closes, focus returns to the tile). Card content per spec list 1–5; retired → Live is a disabled `Button` with struck text, not a link; `here` → status `You're on it`, no Live; AWS → demo login line; `Open project →` is a `Link` to `projectPath(slug)` with `state: { fromHome: true }`.

- [ ] **Step 1: Failing tests:**
  - `opens the card on hover with a mouse` (matchMedia hover:true) → dialog/card named `HLID` visible.
  - `opens the card on tap on a touch screen at desktop width` (hover:false, desktop:true) → hover does nothing, click opens. *(Review Focus 1)*
  - `keyboard: focus opens, Tab reaches Open project, Esc closes and refocuses the tile`. *(Review Focus 2)*
  - `phone shows a bottom sheet dialog and returns focus on close`.
  - `retired Trello has no Live link and shows the retired status`.
  - `Open project links to /projects/hlid`.
  - utils: `nextFocus` reducer cases (open/close/hover-out grace).
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS; check.

### Task 6: Section motion + checkpoint 1

**Files:**
- Create: `constellation/useConstellationMotion.ts`, `constellation/constellation.css` (keyframes only)
- Modify: `Hub.tsx`, `Spokes.tsx`, `ProjectTile.tsx`

Ring spins `HUB.ringSpinS`; spokes flow toward the hub (`startOffset` animation, `SPOKE.flowS`, focused `hotFlowS`); focus dims others to `FOCUS.dimOpacity`, focused tile straightens + scales `FOCUS.scale`; `SIGNAL LOST` flicker. All paused when `!useInView(sectionRef)` or `document.hidden`; reduced motion → none of it, static frame.

- [ ] **Step 1: Failing test:** `renders no animation classes / animate elements with reduced motion`; `pauses spin when the section is off-screen` (mock `useInView` false → `data-paused` on the svg).
- [ ] **Step 2–4:** FAIL → implement → PASS; check; `pnpm build && pnpm test:e2e` (existing suites still green).
- [ ] **Step 5: Checkpoint 1.** Run `mobile-check`; show the user the section (dev server + screenshots, desktop + phone, hover + sheet). On approval: `git add` spec, plan, `.gitignore`, Tasks 1–6 files; commit `feat: add projects constellation section`.

### Task 7: Project route and page shell

**Files:**
- Create: `src/pages/ProjectPage.tsx`, `src/features/projects/page/TopBar.tsx`, `page/useBackToProjects.ts`, `page/page.utils.ts`, `page/page.utils.test.ts`, `src/routes/routes.utils.ts` (if not created in Task 5)
- Modify: `src/routes/routes.consts.ts` (`project: '/projects/:slug'`), `src/routes/routes.config.ts` (lazy child), `src/routes/routes.test.tsx`

**Interfaces:**
- Produces: `projectBySlug(slug: string): Project | undefined`; `neighbours(slug): { prev: Project; next: Project; index: number; total: number }` (wraps); `useBackToProjects(): () => void` (history `state.fromHome` → `navigate(-1)`, else `navigate({ pathname: '/', hash: 'projects' })`).

- [ ] **Step 1: Failing tests:** utils (`neighbours('hlid')` → prev `lazy-apply`, next `duck-shop`, index 8, total 8; `neighbours('duck-shop').prev` → `hlid`); router: `/projects/hlid` renders h1 `HLID`, link/button `← Back to projects`, text `program 8 / 8`, `<title>` contains `hlid`; `/projects/nope` renders the 404 page.
- [ ] **Step 2–4:** FAIL → implement (page renders TopBar + hero title only for now) → PASS; check.

### Task 8: Page body

**Files:**
- Create: `page/Hero.tsx`, `page/MediaFrame.tsx`, `page/Gallery.tsx`, `page/Highlights.tsx`, `page/StoryBlocks.tsx` (problem + built), `page/EraPanel.tsx`, `page/StackChips.tsx`, `page/PrevNext.tsx`, `page/page.test.tsx`; move `src/features/about/CountUp.tsx` + `useCountUp.ts` (+ tests) to `src/components/CountUp/`
- Modify: `CountUp` → props `{ target: number; play: boolean; prefix?: string; suffix?: string }` (About passes `suffix="%"`; output unchanged there), About imports

**Interfaces:**
- Consumes: `Project`, `neighbours`, `CountUp`, `useInView`.

Order and copy per spec "Project page" 3–9. `MediaFrame` props `{ label: string; children }` (browser bar + body). Stats count up when in view; shots are images with caption. Era panel strings from Global Constraints. Thumbnails only when `hero.gallery.length > 0` and not duplicating highlight shots; click opens a larger view (`Dialog` primitive from shadcn CLI if missing — note the dependency in the PR).

- [ ] **Step 1: Failing tests:** hlid page shows stats `28 s`, `$0.11`, `10 of 12` with the exact label, `0`; AI panel heading `HOW AI HELPED`; Trello page shows `WHAT IT TAUGHT ME` and `Every line typed by hand, 2023.`, Live absent; prev/next names; stack chips; About test still shows `%` numbers.
- [ ] **Step 2–4:** FAIL → implement → PASS; check.

### Task 9: How-it-works diagram

**Files:**
- Create: `page/Diagram.tsx`, `page/diagram.test.tsx`

Nodes in order joined by binary links (`binaryDigits`, flowing unless reduced motion); horizontal ≥768px, vertical below. The node whose `title` equals the project name (case-insensitive) gets the green glow; `node.never` renders as the red line. Omitted when `diagram` is absent.

- [ ] **Step 1: Failing tests:** hlid renders 3 nodes `THE MODEL`, `HLID`, `THE REPO` with their `never …` lines; a project without `diagram` renders no "How it works" heading.
- [ ] **Step 2–4:** FAIL → implement → PASS; check.

### Task 10: hlid terminal replay

**Files:**
- Create: `replay/TerminalReplay.tsx`, `replay/replay.test.tsx`; content lines in `projects.ts` (`replay` field) copied verbatim from `../hlid/samples/nodegoat/` (command, pre-scan line, 2–3 `✔ OBS-n` lines, final `report.md written · 28.4 s · $0.11`)

**Interfaces:**
- Consumes: `Terminal` / `useTypewriter` (`src/components/Terminal`), `useInView`.
- Produces: `TerminalReplay` props `{ lines: readonly string[]; label: string; compact?: boolean }` — used by `MediaFrame` on the page and by the card (compact = first 4 lines).

Types when in view, holds the final frame, restarts on re-entry; paused/unmounted typing off-screen or tab hidden; reduced motion → all lines at once.

- [ ] **Step 1: Failing tests:** reduced motion shows every line immediately; `stops typing when scrolled out of view` (mock `useInView` false mid-run → line count stops growing). *(Review Focus 5)*
- [ ] **Step 2–4:** FAIL → implement → PASS; check.

### Task 11: Page load-in + checkpoint 2

**Files:**
- Create: `page/LoadBar.tsx`
- Modify: `src/components/RainDecode/RainDecode.tsx`, `useRainDecode.ts` (+ types, tests): optional `durationS?: number` → progress driven by time from mount instead of ScrollTrigger; existing scroll use unchanged. `ProjectPage.tsx` uses `LoadBar` (`LOADING {slug}.exe` + blocks, config duration) then `RainDecode durationS` over the content (`z-10`, text layer).

- [ ] **Step 1: Failing tests:** `RainDecode` with `durationS` reaches clear after the duration (fake timers / mocked rAF) and does not create a ScrollTrigger; reduced motion → no load bar, no decode canvas.
- [ ] **Step 2–4:** FAIL → implement → PASS; check; `pnpm build && pnpm test:e2e`.
- [ ] **Step 5: Checkpoint 2.** `mobile-check` on `/projects/hlid` and `/projects/trello-clone`; show the user; on approval commit `feat: add project pages`.

### Task 12: E2E, a11y, docs + checkpoint 3

**Files:**
- Create: `e2e/projects.spec.ts`, `e2e/mobile-projects.spec.ts`
- Modify: `e2e/a11y.spec.ts` (add `/projects/hlid`, `/projects/trello-clone`), `README.md` (section row/screenshots `docs/readme/desktop-projects.png`, `mobile-projects.png`, folder list, routes), `CLAUDE.md` (describe the section and `/projects/:slug`), `.claude/rules/*` only if a real mistake in this PR would have been prevented

- [ ] **Step 1: Write specs:**
  - section shows 8 tiles; hovering hlid shows the card; `Open project` → URL `/projects/hlid`; `← Back to projects` → URL `/` with `#projects` in view.
  - **direct** `page.goto('/projects/hlid')` then Back → URL `/#projects`, section heading in viewport. *(Review Focus 4)*
  - footer `Projects` from a project page navigates home and scrolls to the section.
  - `/projects/nope` → 404.
  - mobile (390×664): tap a tile → sheet visible, no horizontal overflow vs `page.viewportSize()`; section + page fit.
- [ ] **Step 2:** `pnpm build && pnpm test:e2e` → all PASS (axe clean on 4 paths).
- [ ] **Step 3:** README screenshots per workflow (desktop 1440×900 @1, mobile 390×664 @3, < 800 KB), show the user.
- [ ] **Step 4: Content handoff.** User supplies media (`src/assets/projects/<slug>/`, webp at the widths used) and edits every `PLACEHOLDER` draft; replace `PLACEHOLDER_IMAGE`; `CI=1 pnpm vitest run src/content/projects.test.ts` → PASS.
- [ ] **Step 5: Checkpoint 3.** Diff review against `CLAUDE.md`/rules; on approval commit `feat: fill projects content and docs`, push, `gh pr create` (title `feat: add projects section and project pages`; body bullets, `.claude:` line, `README:` line, `Verified:` line; note any new dependency).
