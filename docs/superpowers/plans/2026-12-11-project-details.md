# Project Details Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make each `/projects/:slug` page worth its own view: a 30% faster load-in, the stack right under the
photos, "What I built" as a feature list with its tech, the era panel after it, and per-project technical
detail blocks (lists, tables, code, facts).

**Architecture:** Content-driven. `projectSchema` gains `built.features` (replaces `built.bullets`) and an
optional `details` array: a zod discriminated union of four block kinds. Each project moves to its own content
file. The page renders blocks with one small component per kind, in a new `page/details/` folder.

**Tech Stack:** React 19, TypeScript strict, Tailwind 4, zod 4, Vitest + Testing Library, Playwright + axe.

**Spec:** `docs/superpowers/specs/2026-12-11-project-details-design.md`

## Global Constraints

- Work on the current branch `feat/projects-section`. **No commits during the tasks.** The workflow rule says
  the user sees the result before anything is committed. Commit once, after approval (Task 7).
- Every fact in content (routes, entities, numbers, flows, tech names) must match the repo. Repos:
  `/private/tmp/claude-501/s/508373150652/scratchpad/repos/{finalProj,todo-app-aws,Pokedex,rubber-ducky-angular,memory-game}`
  (Trello, AWS Todo, Pokedex, Duck Shop, Memory Game), `../lazy-apply`, `../hlid`, and this repo. If the
  scratchpad copy is gone: `gh repo clone Michael-Uzan/<repo>`.
- Pokedex was an interview take-home: never say or hint so.
- Feature text: what it does for the user, then a short "using …" tail with 1–2 tech names that match the
  repo. Example: "Keep editing with no connection, using a PWA service worker and local storage".
  Duck Shop uses RxJS, not Redux.
- Code blocks are trimmed to what makes the point, at most 24 lines.
- Files ≤ 200 lines, tests ≤ 300. Conditionals use ternary + `null`. No magic strings: kinds come from
  `DETAIL_KIND`. Limits are named consts in the schema file (same pattern as `STACK_MAX`).
- No new dependencies.
- Before showing the result: `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e`, then
  the `mobile-check` skill.

## Review Focus

1. **Float edge at the load-in boundary.** With `barS 0.448` / `decodeS 0.672`, `0.448 + 0.672` is not exactly
   `1.12` in floats, so a ms comparison can leave the page "decoding" one extra tick. → Task 1 compares
   whole ticks and tests that the last tick is `done`.
2. **Long code lines on a 360px phone.** A wide `code` or `table` must scroll inside its box, never widen
   the page. → Task 7's phone overflow check on `pokedex` and `hlid`, the pages with the widest blocks.
3. **Table rows with the wrong cell count** (a typo in content) render a broken grid. → Task 3 schema
   test rejects them.
4. **Duplicate React keys** when two features, rows or facts share text. → Task 4 uses index-qualified
   keys and tests two identical list items render.
5. **Comment-dimming misfires** on JSON with `#` inside a string, or a URL with `//`. → Task 4 tests
   `isCommentLine` only matches lines whose first non-space chars are `//` or `#`.

---

### Task 1: Load-in 30% faster

**Files:**
- Modify: `src/config/projects.config.ts:127-131` (`PAGE_LOAD`)
- Modify: `src/features/projects/page/loadIn.utils.ts`
- Test: `src/features/projects/page/loadIn.utils.test.ts`

**Interfaces:**
- Produces: `PAGE_LOAD = { barS: 0.448, blocks: 8, decodeS: 0.672 }`. `loadInAt(ticks)` has the same signature.

- [ ] **Step 1: Add the failing boundary test** to `loadIn.utils.test.ts`:

```ts
it('is done on the first tick after the bar and decode, with no extra tick', () => {
  const decodeTicks = Math.round((PAGE_LOAD.decodeS / PAGE_LOAD.barS) * PAGE_LOAD.blocks);
  const lastTick = PAGE_LOAD.blocks + decodeTicks;
  expect(loadInAt(lastTick - 1).phase).toBe('decoding');
  expect(loadInAt(lastTick).phase).toBe('done');
});
it('takes about 1.12 s in total', () => {
  expect((PAGE_LOAD.barS + PAGE_LOAD.decodeS) * 1000).toBeCloseTo(1120, 0);
});
```

- [ ] **Step 2: Set the new `PAGE_LOAD` values.** Run `pnpm vitest run src/features/projects/page/loadIn`.
  Expected: the boundary test FAILS (the float edge) or passes by luck. Either way, do Step 3.
- [ ] **Step 3: Make `loadInAt` compare whole ticks.** `barTicks = PAGE_LOAD.blocks`,
  `decodeTicks = Math.round((PAGE_LOAD.decodeS / PAGE_LOAD.barS) * PAGE_LOAD.blocks)`. Loading while
  `ticks < barTicks`, decoding while `ticks < barTicks + decodeTicks`, else done. Change the existing
  test's `DECODE_TICKS` from `Math.ceil` to `Math.round` so it matches.
- [ ] **Step 4:** `pnpm vitest run src/features/projects/page/loadIn` → all PASS (including `loadIn.test.tsx`).

---

### Task 2: One content file per project (pure move)

**Files:**
- Create: `src/content/projectData/{duckShop,trelloClone,memoryGame,awsTodo,pokedex,portfolio,lazyApply,hlid}.ts`
- Modify: `src/content/projects.ts`, `src/components/Footer/footer.consts.ts`,
  `src/components/Footer/FooterProjects.test.tsx`
- Delete: `src/content/projects.ai.ts`, `projects.hand.ts`, `projects.handLater.ts`, `projects.hlid.ts`

Folder is `projectData/`, not `projects/`: a `projects/` folder next to `projects.ts` would make
`@/content/projects` ambiguous to read (a builder call, noted for the user).

**Interfaces:**
- Produces: each file exports one `Project` const (`export const duckShop: Project = …`).
  `src/content/projects.ts` exports `handProjects`, `aiProjects` (same order and contents as today) and
  `projects = [...handProjects, ...aiProjects]`.

- [ ] **Step 1:** Move each project object as-is (no copy changes) into its own file. Shared bits (`aiEra`,
  image aliases) are recreated per file, not exported from a shared util.
- [ ] **Step 2:** Footer imports `aiProjects` / `handProjects` from `@/content/projects`.
- [ ] **Step 3:** `pnpm typecheck && pnpm vitest run src/content src/components/Footer src/features/projects`
  → PASS, with no test changes beyond imports.

---

### Task 3: Schema: features and detail blocks

**Files:**
- Modify: `src/consts/projects.consts.ts`, `src/content/projects.schemas.ts`, `src/types/projects.types.ts`
- Modify: all 8 `src/content/projectData/*.ts` (`built.bullets` → `built.features`, real copy)
- Test: `src/content/projects.test.ts` (move the new schema cases to `projects.schemas.test.ts` if past 300 lines)

**Interfaces:**
- Produces:
  - `DETAIL_KIND = { list: 'list', table: 'table', code: 'code', facts: 'facts' } as const`
  - `projectFeatureSchema = z.object({ name: text, text })`
  - `built: z.object({ title: text, features: z.array(projectFeatureSchema).min(4).max(8) })`
  - `projectDetailSchema`: a discriminated union on `kind`:
    - list: `{ title, intro?, items: text[] 2–8 }`
    - table: `{ title, intro?, columns: text[] 2–4, rows: text[][] ≥1, note? }`; every row's length equals `columns.length`
    - code: `{ title, intro?, label: text, code: text }`; `code.split('\n').length <= 24`
    - facts: `{ title, items: { label: text, value: text }[] 2–8 }`
  - `projectSchema.details: z.array(projectDetailSchema).max(6).optional()`
  - Types: `ProjectFeature`, `ProjectDetail`, and `ProjectDetailOf<K>` (`Extract<ProjectDetail, { kind: K }>`).
    All via `z.infer`.
- Named limits in the schema file: `FEATURES_MIN = 4`, `FEATURES_MAX = 8`, `DETAILS_MAX = 6`,
  `DETAIL_ITEMS_MIN = 2`, `DETAIL_ITEMS_MAX = 8`, `COLUMNS_MIN = 2`, `COLUMNS_MAX = 4`, `CODE_LINES_MAX = 24`.
  Remove `BULLETS_MAX` only if the era panel no longer uses it (it still does: keep it).
- If zod 4 refuses a refined object inside `discriminatedUnion`, put the row-width and line-count checks in
  one `superRefine` on `projectDetailSchema`.

- [ ] **Step 1: Write failing tests:**
  - `'rejects fewer than four features'` (3 features → `success === false`)
  - `'rejects a table row with the wrong number of cells'` (`columns: ['a','b']`, `rows: [['1']]` → false)
  - `'rejects a code block over 24 lines'` (25 lines → false)
  - `'accepts one block of each kind'` (a valid list, table, code and facts → true)
  - `'every feature names its tech'`: for every project, every `feature.text` matches `/\busing\b/i`
- [ ] **Step 2:** `pnpm vitest run src/content` → the new tests FAIL.
- [ ] **Step 3:** Implement the consts, schema and types above.
- [ ] **Step 4: Write 4–8 features per project from its repo.** `name` 2–4 words. `text` in plain English:
  user benefit, then the "using …" tail. Starting points (verify each in code before using it):
  - Trello: board/list/card/label CRUD (Redux + REST), drag and drop (react-beautiful-dnd), live sync
    (Socket.IO rooms per board), offline editing (PWA service worker + local storage), dashboard charts
    (Chart.js), filters, activity feed + notifications, Unsplash backgrounds / Cloudinary uploads.
  - AWS Todo: sign up with an emailed code (Cognito), todo CRUD (GraphQL via Amplify), owner-only data
    (`@auth owner`), filter by name/done, completion stats, typed models (TypeScript).
  - Pokedex: browse with paging 25/50 (Flask API), filter by name/type/attack/defense, sort, captured list
    (Legend-State + session storage), debounced search 300 ms, light/dark (Chakra UI).
  - Duck Shop: catalogue CRUD, filter by name/price/stock/category (RxJS `BehaviorSubject`), reviews,
    cart, nested routes with resolvers (Angular Router), custom pipes.
  - Memory Game: tutorial run, offline play (service worker), board size and timer settings, card sets
    from PokeAPI / RoboHash / randomuser (axios), confetti win.
  - lazy-apply, HLID, Portfolio: from their READMEs and code (`../lazy-apply/README.md`,
    `../hlid/README.md`, this repo's `README.md`).
- [ ] **Step 5:** Update `StoryBlocks.tsx` just enough to typecheck: map `built.features` and show
  `name` + `text`. The full layout is Task 4.
- [ ] **Step 6:** `pnpm typecheck && pnpm vitest run src/content src/features/projects` → PASS.

---

### Task 4: Render: feature list, detail blocks, new page order

**Files:**
- Modify: `src/features/projects/page/StoryBlocks.tsx`, `ProjectArticle.tsx`
- Create: `src/features/projects/page/details/{DetailBlocks,DetailList,DetailTable,DetailCode,DetailFacts}.tsx`,
  `details.utils.ts`, `details.styles.ts`, `details.test.tsx`, `details.utils.test.ts`
- Test: `src/features/projects/page/page.test.tsx`

**Interfaces:**
- Consumes: `ProjectDetail`, `ProjectDetailOf<K>`, `DETAIL_KIND`, `PAGE_HEADING`, `PAGE_PANEL` (Task 3, `page.styles.ts`).
- Produces: `DetailBlocks({ details }: { details: ProjectDetail[] })`, `isCommentLine(line: string): boolean`.

- [ ] **Step 1: Write failing tests:**
  - `details.utils.test.ts`: `isCommentLine('  // note')` and `isCommentLine('# head')` → true.
    `isCommentLine('"url": "https://x"')`, `isCommentLine('a # b')`, `isCommentLine('')` → false.
  - `details.test.tsx`: each kind renders its title as an `h2`. The table has `columns.length` column headers
    and `rows.length × columns.length` cells. The code block has a region named by its `label`. Facts render
    as a `dl` with each label/value. Two identical list items both render (no key clash).
  - `page.test.tsx`: `'orders the page: stack, what I built, era panel, diagram, details'`. On `hlid`, take
    `getAllByRole('heading', { level: 2 })` and check the index order of `Stack` < `What I built` <
    `HOW AI HELPED` < `How it works` < the first detail title. Also `'lists what I built as features'`:
    the hlid "What I built" list has ≥ 4 items.
- [ ] **Step 2:** `pnpm vitest run src/features/projects` → FAIL.
- [ ] **Step 3: Implement.**
  - `StoryBlocks`: problem at full width (when present), then What I built: a `ul`, one column, `md:grid-cols-2`.
    Each item: `▸` (aria-hidden, `text-matrix`), name in `text-white font-semibold`, text in `text-white/80`.
  - `ProjectArticle` order: `Highlights`, `StackChips`, `StoryBlocks`, `EraPanel`, `Diagram`,
    `project.details ? <DetailBlocks …/> : null`, `PrevNext`.
  - `DetailBlocks`: `grid gap-8 md:grid-cols-2`. `code` and `table` get `md:col-span-2`. A switch on `kind`
    picks the component. Each block is a `<section aria-labelledby>` with an `h2` in `PAGE_HEADING` and an
    optional `intro` paragraph.
  - `DetailCode`: a panel with a small header row showing `label`, then a `<pre tabIndex={0}
    aria-label={label}>` with `overflow-x-auto`. It is focusable so keyboard users can scroll it; give it a
    visible focus ring. Lines that pass `isCommentLine` render in `text-white/40`, the rest in
    `text-green-100`. `font-mono text-xs md:text-sm`.
  - `DetailTable`: a `<div className="overflow-x-auto" tabIndex={0} role="region" aria-label={title}>`
    around a real `<table>` with `<th scope="col">`. Mono cells, `border-matrix/25` row lines, then the
    optional `note` in `text-white/60`.
  - `DetailList`: `ul` with the `▸` marker, like StoryBlocks.
  - `DetailFacts`: `dl`, a two-column grid of label (`text-white/60`, uppercase terminal font) and value.
  - Class strings that repeat go in `details.styles.ts`.
  - Keys: `` `${index}-${text}` ``.
- [ ] **Step 4:** `pnpm vitest run src/features/projects && pnpm lint && pnpm typecheck` → PASS.

---

### Task 5: Detail content: the five hand-typed projects

**Files:**
- Modify: `src/content/projectData/{duckShop,trelloClone,memoryGame,awsTodo,pokedex}.ts`. If a file passes
  200 lines, move its blocks to `<name>.details.ts` (export `<name>Details: ProjectDetail[]`).

**Interfaces:**
- Consumes: `ProjectDetail`, `DETAIL_KIND` (Task 3).

Each project gets 2–6 blocks with its own titles. No "Features" block (features live in What I built).
Facts verified during brainstorming:

- [ ] **Trello** (`finalProj`):
  - code `board.json`: board → `lists[]` → `cards[]` (`cardTitle`, `cardLabelIds`, `checklists`, `dueDate`,
    `cardMembers`), plus `labels[]` and `activities[]`, trimmed.
  - table "REST API": `POST /api/auth/login|signup|logout`. `GET /api/boards`, `GET /api/boards/:id`,
    `POST /api/boards` (auth), `PUT /api/boards/:id` (auth), `DELETE /api/boards/:id`. `/api/user` CRUD.
  - list "One change, three paths": the store updates first (optimistic) → save over REST → Socket.IO
    broadcast to the board's room. Offline → saved to local storage. Failure while online → undo to the
    last saved board. The server keeps the newest 20 activities.
- [ ] **AWS Todo** (`todo-app-aws`): code `schema.graphql` (the `Todo @model @auth(owner)` type).
  list "Sign-up flow" (`Auth.signUp` → emailed code → `confirmSignUp` → `signIn`, resend code). facts
  "On AWS" (auth Cognito, API GraphQL through Amplify, DB DynamoDB, hosting Amplify).
- [ ] **Pokedex** (`Pokedex`): table "API" (`POST /` query, `POST /by-name`). code `POST /` request and a
  trimmed response. code `IPokemon`. facts (800 Pokémon, page sizes 25/50, search debounce 300 ms,
  captured names in session storage, Flask on Render, React on Vercel).
- [ ] **Duck Shop** (`rubber-ducky-angular`): code `routes` tree (`rubber-ducks/{products, products/details/:duckId (resolver), reviews, cart}`, `edit/:duckId?` (resolver), `''`, hash routing).
  code entities (`IDuck`, `IReview`, `ICartItem`). list "How a filter flows" (form → `setFilter` →
  `BehaviorSubject` → `loadDucks` → `ducks$` → sort pipe → view). The data is mocked in a service,
  with no server: say so plainly.
- [ ] **Memory Game** (`memory-game`): table "Card sets" (Pokémon → PokeAPI, Profiles → randomuser.me,
  Robots → RoboHash). list "Offline" (service worker: network first, cache each response, fall back
  to cache, clear old caches on activate). code `folders` tree (`js/controller`, `js/service`, `data`,
  `assets/styles`).
- [ ] **Verify:** read each block against the repo once more. Then `pnpm vitest run src/content && pnpm lint` → PASS.

---

### Task 6: Detail content: the three AI projects, and the minimum

**Files:**
- Modify: `src/content/projectData/{lazyApply,hlid,portfolio}.ts` (or their `.details.ts`)
- Test: `src/content/projects.test.ts`

- [ ] **Step 1: Write the failing test** `'every project has at least two detail blocks'`:
  `projects.every((project) => (project.details?.length ?? 0) >= 2)`. Run it: FAIL on these three.
- [ ] **Step 2: lazy-apply:** table "Status points" (STRONG 1.0 / PARTIAL 0.5 / NONE 0.0, with meanings),
  table "Verdict" (coverage < 60% → SKIP. ≥ 80% and score ≥ 70 → GENERATE. Otherwise BORDERLINE. With the
  note "Coverage counts must-haves only. Score is 80% must-haves, 20% nice-to-haves. Thresholds live in
  `config.py`, never in a prompt."), plus a pipeline list or entity code from `../lazy-apply` (verify the
  graph's step names in code).
- [ ] **Step 3: HLID:** table "Tools" (the 4 from the README), code `report.json` (trimmed, as the user
  provided), code `trajectory.jsonl` (3–5 events), list "When a run stops" (submit, max steps, timeout,
  budget, too many bad answers in a row; a report is written either way). Check each against `../hlid/src`.
- [ ] **Step 4: Portfolio:** code `src/` tree (the user's draft, checked against the real folders), list
  "Quality" (the user's four lines), facts (content checked by zod, one rain canvas for the whole page,
  static site on Vercel, five-phone check).
- [ ] **Step 5:** `pnpm vitest run src/content` → PASS.

---

### Task 7: Docs, e2e, phones, show, commit

**Files:**
- Modify: `e2e/projects.spec.ts` or `e2e/mobile-projectPage.spec.ts`, `CLAUDE.md`, `README.md`

- [ ] **Step 1:** In the phone spec, for `pokedex` and `hlid` on every phone: scroll to the bottom and
  assert `document.documentElement.scrollWidth <= page.viewportSize().width`. The existing axe scan must
  cover a page with all four block kinds (pick `pokedex` or `hlid`).
- [ ] **Step 2:** `CLAUDE.md`: the project-page sentence adds "stack under the tiles, a feature list,
  and per-project detail blocks (lists, tables, code, facts)". `README.md`: fix the project-page text
  and the content folder list (`projectData/`).
- [ ] **Step 3:** `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e` → all green.
- [ ] **Step 4:** Run the `mobile-check` skill and look at every screenshot.
- [ ] **Step 5:** Show the user the dev server and screenshots (desktop + phone) of two or three pages.
  Wait for approval.
- [ ] **Step 6 (after approval only):** check the diff against `.claude/rules/`, then:

```bash
git add -A src e2e docs CLAUDE.md README.md
git commit -m "feat: add project features, detail blocks and faster load-in"
```
