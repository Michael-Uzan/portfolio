# Michael Uzan · Portfolio

A one-page portfolio that tells a story as you scroll: digital rain, a white rabbit to follow, a
constellation of projects (each with its own page), two small games, and a red or blue pill at the end.
Projects come first.

**Live:** [michael-uzan-dev.vercel.app](https://michael-uzan-dev.vercel.app/)

<table>
  <tr>
    <td><img src="docs/readme/desktop-home.png" alt="Home: portrait, name and a typing terminal over digital rain" width="480"></td>
    <td><img src="docs/readme/desktop-neo.png" alt="Bullet time: bullets frozen around a photo, terminal below" width="480"></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/readme/mobile-journey.png" alt="Career path on a phone: the rabbit walks a route that turns into binary" width="240"></td>
    <td align="center"><img src="docs/readme/mobile-stack-invaders.png" alt="Stack Invaders on a phone: bugs labeled with tech names and a ship" width="240"></td>
  </tr>
  <tr>
    <td><img src="docs/readme/desktop-projects.png" alt="Pick a program to load: eight project tiles orbit a spinning 8, with the Trello Clone card open" width="480"></td>
    <td><img src="docs/readme/desktop-project-page.png" alt="Trello Clone project page: a demo video with previous and next arrows, and four screenshot tiles below" width="480"></td>
  </tr>
  <tr>
    <td><img src="docs/readme/desktop-choose-pill.png" alt="Choose your channel: two hands holding a red and a blue pill over red and blue rain" width="480"></td>
    <td align="center"><img src="docs/readme/mobile-choose-pill.png" alt="Red pill picked on a phone: an email card with drafts to choose from" width="240"></td>
  </tr>
</table>

## What's inside

| Section                    | What you see                                                                                       | What you do                                  |
| -------------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| **Home**                   | Portrait, name, an auto-typing terminal, dense rain                                                | Click _follow_ and the white rabbit jumps in |
| **Pick a program to load** | Eight projects orbiting a spinning binary hub, by hand → with AI                                   | Hover or tap one for its card, open its page |
| **Who am I?**              | Short story and three cards, uncovered by falling code                                             | Read (animations replay on every visit)      |
| **Decode my career path**  | A route down the page; the rabbit walks station to station                                         | Scroll; the path behind it turns into binary |
| **Stack Invaders**         | Bugs labeled with my stack                                                                         | Shoot them to unlock the stack list          |
| **Bullet time**            | A photo with clusters of frozen bullets                                                            | Click a cluster, a terminal prints about me  |
| **Choose your channel**    | Hands holding a red and a blue pill, red/blue rain                                                 | Red: email me. Blue: share the site          |
| **Footer**                 | Green glass: back-to-top rabbit, a bendable quote, section nav, contact, copy-email, offline badge | Jump anywhere, or get in touch               |

Between sections the white rabbit falls through black gaps, and now and then a small gray rabbit hides in the rain.

<details>
<summary><b>Project pages and the footer, up close</b></summary>

- **Opening a project:** hover or focus a tile for a side card, or tap it for a bottom sheet. _More details_ goes
  to the project page, and Back returns to the same scroll spot.
- **A project page** loads in under falling code: a demo video, terminal replay or screenshot hero (‹ › steps
  through it and the screenshot tiles), count-up highlights, the stack, a feature list with the tech behind each,
  the era panel, a flowing diagram and detail blocks (lists, tables, code, facts, pictures).
- **Picking a pill** flashes it, bursts it into code and opens a card in its colour.
- **The footer** quote decodes out of the rain and bends like a spoon on hover or tap. Its nav scrolls smoothly
  and lists the project pages, AI first (behind a chevron on phones). It ends with contact links, copy-email, the
  repo link and a typed sign-off.
- **Offline and install:** after one visit the whole site works with no connection (pages, photos, both games).
  The footer then shows `● cached · works offline` and, in browsers that offer it, an Install button. A red
  `signal lost` line appears when the connection drops (the browser flag plus a tiny request to the site itself,
  since the flag alone misses Wi-Fi without internet) and a green `reconnected` when it returns. The two demo videos
  are never cached, so offline they show their poster and say they need a connection. A new version waits until
  every tab is closed, then takes over on the next visit, with no prompt.

</details>

## Stack

| Area    | Tools                                                  |
| ------- | ------------------------------------------------------ |
| App     | Vite · React 19 · TypeScript (strict) · react-router   |
| Style   | Tailwind CSS 4 · shadcn/ui (`cva`, `cn`, radix-ui)     |
| Motion  | GSAP + ScrollTrigger (`@gsap/react`) · Canvas 2D       |
| Data    | zod 4 schemas for all site content                     |
| Quality | Vitest + Testing Library · Playwright + axe · ESLint 9 |
| Offline | vite-plugin-pwa (generated Workbox service worker)     |
| Ship    | pnpm · Husky + lint-staged · Vercel                    |

## Quick start

Needs **Node ≥ 22.22** and **pnpm 10**.

```bash
pnpm install
pnpm dev
```

| Command                        | What it does                                                |
| ------------------------------ | ----------------------------------------------------------- |
| `pnpm dev`                     | Dev server                                                  |
| `pnpm lint` / `pnpm typecheck` | ESLint (zero warnings) / TypeScript                         |
| `pnpm test`                    | Vitest unit + component tests                               |
| `pnpm test:coverage`           | Unit tests with a coverage report in `coverage/`            |
| `pnpm knip`                    | Unused files, exports and dependencies                      |
| `pnpm test:e2e`                | Playwright e2e + axe accessibility scan                     |
| `pnpm test:mobile`             | Five-phone fit check, screenshots in `test-results/mobile/` |
| `pnpm build`                   | Production build to `dist/`                                 |

**Edit the content:** all text lives in `src/content/`. Change it, run `pnpm test` (the zod schemas check it),
push, and Vercel redeploys.

---

## Architecture

One long home page plus a page per project (`/projects/:slug`). The rain canvas sits behind everything; sections
stack on top, joined by rabbit seams.

```mermaid
flowchart TD
    main["main.tsx<br/>load fonts → render"] --> router["react-router<br/>routes.config.ts"]
    router --> layout["RootLayout"]
    layout --> rain["MatrixRain<br/>fixed canvas, -z-10"]
    layout --> page["HomePage (lazy)"]
    layout --> projectPage["ProjectPage (lazy)<br/>/projects/:slug"]
    layout --> footer["Footer"]
    layout --> offline["ConnectionMessage<br/>offline notice"]
    page --> home["Home"]
    page --> projects["Projects"]
    page --> seam1(["RabbitSeam · fall"])
    page --> about["Who am I?"]
    page --> seam2(["RabbitSeam · land"])
    page --> journey["Journey"]
    page --> seam3(["RabbitSeam · fall"])
    page --> stack["Stack Invaders"]
    page --> seam4(["RabbitSeam · fall"])
    page --> bullet["Bullet time"]
    page --> seam5(["RabbitSeam · fall"])
    page --> pill["Choose a pill"]
    projects -. "More details" .-> projectPage
    projects & about & journey & stack & bullet & pill -.-> shell["SectionShell<br/>heading + eyebrow rabbit + scroll fade"]
```

<details>
<summary><b>Layers and the rabbit handoff</b></summary>

Everything competes in the page's root stacking context, so the layers are fixed:

| Layer                       | z-index | Notes                                       |
| --------------------------- | ------- | ------------------------------------------- |
| Black backdrop              | `-z-30` | Under everything                            |
| Section images (Neo, …)     | `-z-20` | Below the rain, so the rain falls over them |
| Rain canvas                 | `-z-10` | One fixed canvas for the whole page         |
| Section content             | auto    | No `isolate`, no opaque background          |
| Text curtain (`RainDecode`) | `z-10`  | Falling code that uncovers Projects, About  |
| Section veils (scroll fade) | `z-20`  | Fade to black as a section leaves           |
| Falling rabbit + trail      | `z-30`  | Always on top near the seams                |

- **`SectionShell`** gives every section after Home the same frame: a heading with a tiny animated
  rabbit, and a blur-and-fade to black as you scroll past. Each section's settings are one entry in
  `SECTION_SHELLS` (`src/config/sectionShell.config.ts`).
- **`RabbitSeam`** is the black gap between sections. In a `fall` seam the rabbit drops through; in the one
  `land` seam (before Journey) it lands, and Journey's route rabbit takes over at the middle line of the
  screen (`HANDOFF.line`).
- **Home** is the only `isolate` section, on purpose: its veil blacks out the dense rain as you leave it.

</details>

## Data flow

Content is plain TypeScript, checked by zod in tests. Tuning numbers and shown values live apart from
components, so a section only wires things together.

```mermaid
flowchart LR
    subgraph data ["What the site says"]
        content["src/content/*.ts + projects/<br/>journey · stack · about · projects<br/>profile · terminal · bulletTime<br/>choosePill"]
        consts["src/consts/<br/>links + email · section ids"]
    end
    subgraph rules ["How it behaves"]
        config["src/config/<br/>fps · spacing · fades · breakpoints"]
    end
    schemas["*.schemas.ts<br/>zod"] -. "pnpm test validates" .-> content
    content --> features["src/features/*<br/>sections"]
    consts --> features
    config --> features
    features --> gsap["GSAP ScrollTrigger<br/>scroll → animation"]
    features --> canvas["Canvas rAF loops<br/>rain · game"]
    gsap & canvas --> screen(["what you see"])
```

<details>
<summary><b>Inside a section</b></summary>

Every feature has the same shape, so a component stays short and reads as a list of steps.

```mermaid
flowchart LR
    section["Section.tsx<br/>layout only"] --> hook["useSomething.ts<br/>orchestration"]
    hook --> utils["*.utils.ts<br/>pure steps, unit-tested"]
    hook --> gsap["useGSAP<br/>scope + revertOnUpdate"]
    config["*.config.ts"] --> hook
```

- Motion always goes through `useGSAP` and respects reduced motion: no pinning, a static result instead.
- Canvas and rAF loops pause when the tab is hidden or the element is off screen.
- Actions fire on `click`, never on touch start, so a scroll on a phone never triggers anything.

</details>

## Folders

```text
src/
  app/          root layout, route error boundary
  routes/       route paths, route table (home, /projects/:slug, 404)
  pages/        lazy-loaded pages
  features/     one folder per section: home, about, journey, stackInvaders, projects, bulletTime, choosePill
  components/   shared pieces: MatrixRain, SectionShell, RabbitSeam, RainDecode, Footer, Pwa, Terminal …
    ui/         shadcn primitives
  content/      site text + zod schemas
  config/       behavior and tuning (fps, spacing, breakpoints)
  consts/       values shown on the site (links, email, section ids)
  hooks/ utils/ types/   shared across the project
  lib/          third-party wrappers only (cn, GSAP setup)
e2e/            Playwright specs (desktop, five phones, axe)
docs/superpowers/   design specs and plans
```

<details>
<summary><b>File suffixes</b></summary>

| Suffix                        | Holds                                      | Example               |
| ----------------------------- | ------------------------------------------ | --------------------- |
| `.types.ts`                   | types and interfaces                       | `MatrixRain.types.ts` |
| `.consts.ts`                  | values shown on the site, fixed value sets | `links.consts.ts`     |
| `.config.ts`                  | behavior and tuning                        | `journey.config.ts`   |
| `.utils.ts`                   | functions only                             | `rain.utils.ts`       |
| `.schemas.ts`                 | zod schemas                                | `journey.schemas.ts`  |
| `.styles.ts` / `.variants.ts` | styles pulled out of a component           | `station.styles.ts`   |
| `.test.ts(x)`                 | tests, next to the file under test         | `rain.test.ts`        |

Big features split into subject folders, e.g. `stackInvaders/` → `engine/` (pure game rules), `loop/` (rAF + DOM),
`arena/`, `hud/`, `overlay/`; `projects/` → `constellation/`, `card/`, `page/`, `replay/`. The full rules live in [`.claude/rules/`](.claude/rules/).

</details>

## Data structures

Content types come straight from the schemas (`z.infer`), so the data and its types never disagree.

**Journey station** (`src/content/journey.ts`): one per stop on the career path, oldest first.

| Field                       | Type                                  | Rule                   |
| --------------------------- | ------------------------------------- | ---------------------- |
| `id`                        | string                                | kebab-case, unique     |
| `year`                      | number                                | 1990–2100, in order    |
| `endYear`                   | number \| `'present'`                 | optional               |
| `kind`                      | `'degree'` \| `'role'` \| `'project'` | picks the station icon |
| `title` · `org` · `summary` | string                                | not empty              |
| `link`                      | URL                                   | optional               |

<details>
<summary><b>More: projects, stack items, about, terminals, pills, rain</b></summary>

**Project** (`src/content/projects/projectData/<name>.ts`, listed in order in `src/content/projects/projects.ts`): one per program in the constellation and one page each, oldest first. Its detail blocks sit next to it in `<name>.details.ts`.
Media lives in `src/assets/projects/<slug>/` (16:10 webp; demo clips are silent mp4) and is imported in
`projects.images.ts`. The hero shows the video, else the replay, else the photo; the ‹ › arrows step through it
and the screenshot tiles.

| Field                             | Type                                     | Rule                                      |
| --------------------------------- | ---------------------------------------- | ----------------------------------------- |
| `slug`                            | string                                   | kebab-case, unique; the page URL          |
| `year`                            | number                                   | in order                                  |
| `era`                             | `'hand'` \| `'ai'`                       | tile colour, era panel kind               |
| `status`                          | `live` \| `retired` \| `here` \| `local` | retired projects have no live link        |
| `pitch` · `proofPoints` · `stack` | string · 2 strings · ≤ 6 chips           | the card                                  |
| `tile` · `card` · `hero`          | images; `hero.video` optional            | constellation, card, page hero + gallery  |
| `highlights`                      | 4 × stat \| screenshot                   | stats count up; screenshots swap the hero |
| `replay`                          | terminal lines                           | typed in the hero instead of a photo      |
| `built`                           | 4–8 features (`name`, `text`)            | each text ends "using …" with its tech    |
| `diagram` · `eraPanel`            | 2–4 nodes · 3 lessons (AI: + text)       | the page story                            |
| `details`                         | ≤ 7 × list, table, code, facts, image    | per-project tech; every page has ≥ 2      |

**Stack item** (`src/content/stack.ts`): one bug per tech in Stack Invaders.

| Field      | Type                                                         | Rule                               |
| ---------- | ------------------------------------------------------------ | ---------------------------------- |
| `name`     | string                                                       | unique; shown in the unlocked list |
| `label`    | string                                                       | ≤ 8 chars, printed on the bug      |
| `category` | `ai` \| `frontend` \| `backend` \| `workflow` \| `languages` | groups on the win screen           |
| `color`    | `#rrggbb`                                                    | brand color, shown muted           |
| `sprite`   | `'a'` \| `'b'`                                               | bug shape                          |

**About** (`src/content/about.ts`): `paragraphs[]`, `cards[]` (`id`, `title`, `body`) and an `offScreen` note (`label`, `text`). Text marks
highlights with `**…**`, and the schema rejects an unclosed one.

**Terminals:** Home's lines (`terminal.ts`) are a list of strings with at least one non-empty line. Bullet time
(`bulletTime.ts`) has one block per bullet cluster, each with a unique `id` and at least one non-empty line.

**Choose a pill** (`src/content/choosePill.ts`): every line of the section, including the two email drafts
(`presets.role`, `presets.referral`: `label`, `subject`, `body`) and the share message.

**Rain state** (`MatrixRain.types.ts`): `RainState = { columns: RainColumn[] }`, sorted far → near. Each
`RainColumn` holds its `x`, `depth`, `fontSize`, head row `y`, `speed`, `alpha`, `trail`, and either its own
`glyphs` (short) or a `seed` + `period` + lane (long).

</details>

## Matrix rain

One fixed `<canvas>` paints the rain for the whole page at **30 fps**. Columns live in page space, so scrolling
only shifts which part of them is drawn.

```mermaid
flowchart LR
    resize["resize<br/>(canvas or body)"] --> bounds["measure Home height"]
    bounds --> create["createRain<br/>clusters of columns"]
    tick["rAF tick<br/>capped at 30 fps"] --> draw["drawFrame<br/>white glowing head<br/>green fading trail"]
    draw --> rabbit["rain rabbit<br/>(sometimes)"]
    rabbit --> step["stepRain<br/>move columns"]
    step --> tick
    create -. state .-> draw
```

Columns come in clusters of three depths, which gives the rain parallax:

| Depth | Font  | Speed (rows / frame) | Opacity    |
| ----- | ----- | -------------------- | ---------- |
| far   | 10 px | 0.3 – 0.5            | 0.35 – 0.6 |
| mid   | 16 px | 0.5 – 0.8            | 0.6 – 0.9  |
| near  | 28 px | 0.8 – 1.1            | 0.8 – 1    |

<details>
<summary><b>Short columns, long columns and rabbits</b></summary>

| Kind  | Where it falls      | How it works                                                                                                         |
| ----- | ------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Short | Home only (dense)   | 18-glyph trail; past Home's bottom it restarts at random, so the drops stay staggered                                |
| Long  | Down the whole page | ~7% of columns (at least 3), faint (×0.32, ×0.28 on phones), 2× speed, 800 px trail, a new streak every 1000–1800 px |

- Long columns have **stateless glyphs**: each row's character comes from a seed and the row number, so a
  streak looks the same every time it wraps, and nothing is stored per row however tall the page is.
- Each long column owns an equal **lane** of the width, so the faint streams spread evenly.
- **Bands:** a region marked `data-rain-band` (Choose a pill) gets extra short columns, red on the left half
  and blue on the right. `data-rain-dim="left|right"` fades one side when a pill is picked.
- **Rain rabbits:** every 2.5–4 s the rain may draw a small gray rabbit in a visible section's side gutter
  (at most 3 at once). Sections opt in with `data-rain-rabbit`; Home never gets one.
- **Saves work:** frames are skipped while the tab is hidden, and a resize that keeps the width keeps the drops.
- **Reduced motion:** no animation and no rabbits; a still frame is painted and redrawn on scroll.
- **Tuning:** the rain numbers live in `src/config/matrixRain.config.ts`, the rabbit ones in `src/config/rabbit.config.ts`.

</details>

## Quality

- **Tests:** Vitest for utils, hooks, schemas and components; Playwright for real scrolling, on desktop and five phones.
- **Accessibility:** axe scan in e2e, keyboard focus on everything, `aria-live` for changing text, a skip link.
- **Phones:** sizes follow screen height as well as width, so short and tall phones both fit.
- **Rules:** ESLint enforces the code style (zero warnings); Husky lints staged files before each commit.
