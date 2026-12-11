# Project pages: faster load-in, stack up top, detail blocks

## Why

Each project has its own route (`/projects/:slug`), but the page says little more than the card does:
a pitch, four tiles, three "What I built" bullets, an optional diagram. A second view that adds so little
is wasted. The pages should give a reader who is a bit technical (a tech lead, a developer on a hiring loop)
real substance: features, data entities, API calls, how the parts are orchestrated. They should still read
easily: technical, not a code dump.

## Goals

1. **Load-in 30% faster.** `PAGE_LOAD` today: bar 0.64 s + decode 0.96 s = 1.6 s. New: bar 0.448 s +
   decode 0.672 s ≈ 1.12 s. Block count stays 8 (tick 56 ms).
2. **Stack higher.** `StackChips` moves from near the bottom to right under the photos (Highlights) and
   before the story (problem / What I built).
3. **What I built = a feature list.** Today it is 1–3 plain bullets. It becomes 4–8 features, each a
   short name plus one line on what it does and the tech behind it (`Offline mode — keep editing with
   no connection, using a PWA service worker and local storage`).
4. **Era panel right after What I built**, so "what I built" is followed directly by "how I built it".
5. **Detail blocks.** Each project gets its own list of detail blocks, with its own titles and its own mix
   of kinds. No shared fixed template.

New page order:

```
TopBar
Hero (video / replay / screenshot, ‹ ›)
Highlights (4 tiles)
Stack            ← moved up
Problem?
What I built     ← now a feature list
EraPanel         ← moved up
Diagram?         ← now before the details (overview first, then depth)
Detail blocks    ← new
PrevNext
```

## Non-goals

- No markdown rendering, no syntax-highlighting dependency.
- No change to the home Projects section (orbit, card, sheet).
- No new media (photos, videos).

## Anti-goals

- Invented facts. Every entity, route, number and flow must match the repo. Where a repo is thin, the page
  gets fewer blocks rather than filler.
- Code dumps. Snippets are trimmed to what makes the point (≤ ~20 lines).
- Pokedex was an interview take-home: never say so.
- Pages that break on phones: code scrolls sideways inside its box, and the page never does.

## Approaches

- **A. Typed detail blocks per project (picked).** A `details` array in each project's content, made of
  a few block kinds, each with its own title. Free mix per page, zod-validated, one styled component
  per kind.
- B. One fixed "Under the hood" section with set fields (features / API / entities / structure).
  Rejected: every page would get the same titles, and the user wants each page to differ.
- C. Markdown per project, rendered. Rejected: needs a dependency, gives less control over the look,
  and zod can't check the structure.

## Design

### What I built (`built` in the schema)

- `built: { title, features: { name, text }[] }`, 4–8 features (replaces `bullets`, 1–3).
- `name`: 2–4 words. `text`: one line, plain English: what it does for the user, then the tech that
  does it, in a short "using …" tail. Examples: "Add ducks to the cart and see it update live, using an
  RxJS store", "Keep editing with no connection, using a PWA service worker and local storage".
  1–2 tech names per feature, and they must match the repo (Duck Shop uses RxJS, not Redux).
- Layout: problem (when there is one) sits above it at full width, no longer beside it. Features
  render as a list: one column on phones, two columns on `md+`. Each one has a `▸` marker, the name
  in white, the text in `text-white/80`.
- Since features live here, detail blocks don't repeat a "Features" list.

### Block kinds (`src/content/projects.schemas.ts`)

A discriminated union on `kind`, with consts in `DETAIL_KIND` (`@/consts/projects.consts`):

| kind    | fields                                                         | use for                                      |
| ------- | -------------------------------------------------------------- | -------------------------------------------- |
| `list`  | `title`, `intro?`, `items: text[]` (2–8)                       | decisions, steps of a flow, stop conditions  |
| `table` | `title`, `intro?`, `columns: text[]` (2–4), `rows: text[][]`, `note?` | API endpoints, verdict thresholds, tools |
| `code`  | `title`, `intro?`, `label` (e.g. `schema.graphql`), `code: string` (≤ 24 lines) | entities, request/response, report.json, folder tree |
| `facts` | `title`, `items: { label, value }[]` (2–8)                     | auth / DB / hosting / sizes, at a glance      |

- Every row in a table has as many cells as there are `columns` (a schema `refine`).
- `project.details` is optional, 0–6 blocks. A test asks for at least 2 blocks on every page.
- A `code` block's line limit is checked in the schema too.

### Rendering (`src/features/projects/page/`)

- `DetailBlocks.tsx` maps blocks to `DetailList`, `DetailTable`, `DetailCode`, `DetailFacts` (one file each
  if they have siblings; folder `details/` if the feature folder grows past ~15 files).
- Each block is a `<section>` with an `h2` in `PAGE_HEADING` style, labelled by it.
- Look: the same matrix glass as the rest of the page: `border-matrix/25`, `bg-white/[0.03]`,
  green-tinted mono for code and tables.
- Layout: one column on phones. On `md+`, a two-column grid where `code` and `table` span both columns,
  and `list` / `facts` fill one column each.
- `code`: a `<pre>` with `overflow-x-auto`, a small header showing `label`, `aria-label` set to the
  label. Lines starting with `//` or `#` are dimmed. That's all the highlighting there is.
- `table`: a real `<table>`. On phones it scrolls sideways inside its box (`overflow-x-auto`), with no
  card-stacking.
- No new animation. Blocks sit inside the page that already decodes in.

### Content files

Content grows a lot, so each project moves to its own file: `src/content/projectData/<name>.ts`
(`projects.ts` keeps the ordered list). A file that still passes 200 lines splits its blocks into
`<slug>.details.ts`. Existing `projects.ai.ts`, `projects.hand.ts`, `projects.handLater.ts`,
`projects.hlid.ts` go away.

### Per-project outline (facts already checked in the repos)

Titles are proposals. The builder writes the final copy from the repo. Each project's What I built
feature list comes from the repo too (the old READMEs' feature lists are a starting point, checked
against the code).

- **Trello Clone** (`finalProj`): Board document as code (board → lists → cards,
  labels, activities capped at 20 on save). REST API table (`/api/auth` login/signup/logout,
  `/api/boards` GET/GET :id/POST/PUT/DELETE with `requireAuth`, `/api/user`). "One update, three paths":
  a list of the flow: optimistic store update → save → socket broadcast to the board's room; offline →
  saved locally; online failure → undo to the last saved board.
- **AWS Todo** (`todo-app-aws`): `schema.graphql` code (`Todo @model @auth(owner)`).
  Sign-up flow list (sign up → emailed confirmation code → sign in, via Cognito). Facts: auth Cognito,
  API GraphQL via Amplify, DB DynamoDB, hosting Amplify, typed models in TypeScript.
- **Pokedex** (`Pokedex`): About (the README description). API table (`POST /` query with
  page/perPage/filterBy/sortBy, `POST /by-name`). Request + response code. `IPokemon` entity code.
  Facts: 800 Pokémon, page sizes 25/50, 300 ms debounced search, captured list kept in session storage,
  light/dark theme.
- **Duck Shop** (`rubber-ducky-angular`): Routes as a tree code block (nested
  `rubber-ducks/*`, resolvers on details/edit). Entities code (`IDuck`, `IReview`, `ICartItem`).
  "How filtering flows" list (filter `BehaviorSubject` → `loadDucks` → `ducks$` observable → custom
  sort pipe).
- **Memory Game** (`memory-game`): Card sources table (Pokémon / profiles / robots and
  the API behind each). Offline list (service worker: network first, cache fallback, old caches
  cleared on activate). Folder tree code (controllers / services / data).
- **lazy-apply** (local repo): The verdict tables (status → points; coverage/score → verdict), with the
  note that thresholds live in `config.py`, never in a prompt. Pipeline list (setup → check → compose,
  the graph's steps). A data entity or fit-report code. CLI commands facts.
- **HLID** (local repo): Tools table (`list_dir`, `read_file`, `record_observation`, `submit_report`).
  Trimmed `report.json` and `trajectory.jsonl` code. Stop conditions list. Outputs table
  (`report.json` / `report.md` / `trajectory.jsonl`).
- **This Portfolio** (local repo): Folders tree code (from the user's draft). Quality list (tests, a11y,
  phones, rules, from the user's draft). Facts: content validated by zod, one rain canvas, static
  on Vercel.

Prose stays plain English. The rule of 1–2 tech names per line applies to pitch and proof points,
not to detail blocks, which are technical on purpose.

### Tests

- Schema: table row width, code line limit, block count; every project has ≥ 2 blocks (`projects.test.ts`).
- `loadIn.utils.test.ts`: updated timings.
- Component: each kind renders its title, a table renders the right number of cells, code has its label.
- `page.test.tsx`: section order (Stack → What I built → era panel → diagram → details).
- Schema: What I built has 4–8 features.
- e2e: axe stays clean on a project page with every block kind. Phone check: no page-level horizontal
  overflow on the five phones (code/table scroll inside their boxes).

### Docs

- `CLAUDE.md`: project page sentence mentions the detail blocks.
- `README.md`: small feature update → fix the project-page description and the content folder list.

### Calls made without the user (check these)

- Diagram moves before the detail blocks (overview first, then depth).
- No shared "Under the hood" heading over the blocks: each block's own title is enough.
- Tables scroll sideways on phones instead of stacking into cards.
- No syntax highlighting, only dimmed comment lines.
- Repo clones for the five old projects: `/private/tmp/claude-501/s/508373150652/scratchpad/repos/`
  (temporary; re-clone with `gh repo clone Michael-Uzan/<repo>` if gone).

## Left to the builder

- Exact copy and block titles per project (from the repos, within the outline above).
- Whether `DetailBlocks` gets its own `details/` subfolder.
- Exact Tailwind classes, within the look described above.
