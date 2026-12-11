# Projects section + project pages — design

## Intent
The site tells who Michael is and where he worked, but never shows what he built. Add a **Projects**
section that tells the five-year story at a glance (2021 typed by hand → 2026 built with AI, the AI
work highlighted), and a page per project where a recruiter or dev manager can dig in: demo, photos,
numbers, a diagram, then the live app or the repo.

Two readers, both served:
- **Skimmer** (most visitors): gets years, eras and names in one look; a hover/tap card gives the
  pitch and links without leaving the scroll story.
- **Deep diver**: "Open project" goes to `/projects/<slug>`, a full page with room for media.

The site is live, so all work is on `feat/projects-section` and ships in one PR the user merges.

## Goals
- Section after Stack Invaders: "you unlocked my stack; here is what I built with it".
- At a glance: year, era (by hand / with AI), name, photo for each of 8 projects.
- AI projects visibly lead (bigger, glowing, near the centre).
- A shareable page per project, same rain and footer as home, reached from the card.
- Reuse the site's language and code: section shell + hop rabbit, binary lines, rain, `RainDecode`,
  `CountUp`, terminal font, footer (DRY, user requirement).

## Non-goals
- Reviving the Trello clone (later, separate repo; flip one content field then).
- A CMS or fetching from GitHub at runtime. Content is a static file.
- Showing every repo. Exactly the 8 below.

## Anti-goals (a failure even if it works)
- Any number that reads as failure ("10/12" without context). Proof points are written as wins.
- Phone visitors seeing fewer projects than desktop.
- Hover-only interaction (phones have no hover).
- Slowing the home page: project-page media must not load with home.

## The 8 projects (decided)
| Order | Project | Year | Era | Status | Notes |
|---|---|---|---|---|---|
| 1 | Duck Shop (`rubber-ducky-angular`) | 2021 | by hand | live (GitHub Pages) | only Angular project |
| 2 | Memory Game | 2022 | by hand | live (GitHub Pages) | vanilla PWA, offline |
| 3 | AWS Todo (`todo-app-aws`) | 2022 | by hand | live (Amplify) | needs login: show demo creds `junior` / `12345678` (already public on its login page) |
| 4 | Trello Clone (`finalProj`) | 2023 | by hand | **retired** | team project, Coding Academy bootcamp, fork of `shanypo/finalProj`; server gone |
| 5 | Pokedex | 2025 | by hand | live (Vercel) | full-stack |
| 6 | This Portfolio | 2026 | with AI | "you're here" | |
| 7 | lazy-apply | 2026 | with AI | repo + diagrams | big tile |
| 8 | hlid | 2026 | with AI | repo + demo video | big tile |

Order is chronological; it drives page prev/next and "program n / 8". Years come from repo creation
dates; the user confirms each in the content file.

## Approaches considered (route)
1. **Section only** (card or modal holds everything): no shareable link, video/diagrams cramped,
   all media loads with home. Rejected.
2. **Page only** (tile click navigates): every glance leaves the story. Rejected.
3. **Hover card in the section + page per project** — **picked by the user.** Skimmers stay;
   deep divers get a real, lazy-loaded, linkable page.

## Approaches considered (section layout)
Mocked in the browser: (A) constellation with binary spokes to a centre, (B) a time ring in year
order. **User picked A.** Centre options: count + legend / portrait / CRT. **User picked count + legend.**
Card options: media card / terminal card. **User picked media card.**

## Section design (decided)
Mockups: `.superpowers/brainstorm/13139-1796824130/content/layout-v4.html` (final section),
`project-page.html` (page). Local only, not committed.

- **Shell**: new `SECTION_SHELLS.projects` entry, `headingPlacement: shell`, `eyebrowRabbit: hop`,
  `rainRabbit: both`, own fade config. Eyebrow `// my projects`, title `PICK A PROGRAM TO LOAD`.
  `SECTION_IDS.projects`, `FOOTER_NAV` entry "Projects" between Stack Invaders and Bullet Time.
- **Placement** in `HomePage`: `StackInvadersSection` → `RabbitSeam fall` → `ProjectsSection` →
  `RabbitSeam fall` → `BulletTimeSection`.
- **Intro** under the title (two lines, `max-w` ~470px), both phrases green:
  desktop "Five years of things I built: *typed line by line* at first, now *built alongside AI*.
  Hover a program to load it." Phone: "…*typed by hand* at first, now *built with AI*. Tap one to load it."
- **Centre hub**: a dark green radial disc, **no outline**; its edge is a ring of `1010` glyphs turning
  slowly (≈60 s/turn). Inside: big `8` (Bebas), `PROJECTS`, `2021 → 2026`, legend
  `■ by hand` (grey) `■ with AI` (green). Count and years derive from content.
- **No outer orbit** (user removed it).
- **Tiles**: framed "screens" (thin frame, photo 16:10, name inside the frame, year · era under it in
  VT323), slight per-tile tilt (config). By-hand tiles: photo greyscale-ish, grey frame. AI tiles:
  green frame + glow, larger; hlid and lazy-apply largest and nearest the centre.
  Retired tile: scanline fill, `SIGNAL LOST` flicker, dashed frame.
- **Spokes**: each tile joins the hub with a curved line drawn as binary glyphs flowing toward the
  centre (faint for by-hand, brighter for AI). Same glyph look as the Journey route.
- **Positions**: percent positions from config inside a max-width strip, per breakpoint
  (phone / tablet / desktop / ultrawide). A test proves no tile touches another or the hub at
  each size (existing rule for floating % items).
- **Focus state** (hover or keyboard focus on desktop; tap on phone): other tiles dim to ~30%,
  the tile straightens and grows ~1.12, its spoke glows and flows faster.

### Card (desktop: beside the tile; phone: bottom sheet)
Glass card in the About-card family (green hairline, dark green gradient, blur), ~300px wide:
1. Media: screenshot or short **muted** loop inside a small browser frame (address bar shows a
   short label, e.g. `terminal · npm run demo`, `trello-clone · offline`).
2. Title (Bebas), then chips: year, `✦ Built with AI` (filled green) or `⌨ Typed by hand` (grey).
3. Status line with dot: live / "CLI tool · watch the demo run" / "Server retired · screenshots & code remain" / "You're on it".
4. One-sentence pitch; two proof points (wins); stack chips (≤4).
5. Actions: `Code` (GitHub), `Live` or `▶ Demo` (disabled + struck for retired), primary
   `Open project →`. AWS Todo's card shows the demo login.

Behaviour:
- Desktop: opens on hover **and** on focus; stays while the pointer is on tile or card; Esc closes.
  Placed on the side with room (left of right-hand tiles), never off-screen.
- Phone: tile **click** opens a bottom sheet with the same card; tap outside, swipe down, or Esc
  closes; focus moves into the sheet and returns to the tile. A press never opens anything
  (rule: actions fire on `click`).
- A tile is a `Button`; the card is labelled by the project name; links are real anchors.

## Project page design (decided)
Route `ROUTES.project = '/projects/:slug'`, lazy page `ProjectPage`, under `RootLayout` (rain + footer
come for free). Unknown slug → existing NotFound page. `<title>` = `<Name> · <profile.name>`.

Top to bottom:
1. **Top bar**: `← Back to projects` (to `/#projects`, landing on the section) · `program n / 8` with ‹ ›.
2. **Load-in** (Matrix touch): a brief `LOADING <slug>.exe ▮▮▮▯` line, then the content uncovers via
   `RainDecode`. Reduced motion: no bar, content shown at once.
3. **Hero**: `// program loaded` + rabbit, name in large glowing VT323, chips (year, era, kind, Solo/Team),
   pitch sentence, buttons (`View code`, `Live` / `Watch demo`). Right: main media in a browser/terminal
   frame (video = muted loop with a visible play/pause control; else image) + thumbnails when there
   are extra screenshots (click → larger view).
4. **Highlights**: 4 tiles; each is a **stat** (big number counting up via `CountUp`, label) or a
   **shot** (screenshot + caption). hlid: `28 s` · `$0.11` · `10 of 12` "known vulnerabilities caught in
   OWASP NodeGoat, a test app built full of them" · `0` "files written or run. It only reads."
5. **The problem / What I built**: short paragraph + up to 3 bullets.
6. **How it works** (optional): diagram of nodes joined by flowing binary lines; stacks vertically on phones.
7. **Era panel**:
   - AI projects: green `✦ // BUILT WITH AI — HOW AI HELPED`, text **written by the user**.
   - By-hand projects: grey `⌨ // BUILT BEFORE AI — WHAT IT TAUGHT ME`, "Every line typed by hand, <year>."
     + 2–3 learned bullets (drafted from the repo, user corrects).
8. **Stack** chips.
9. **Prev / next program** cards (wrap around), then the footer.

Footer section links must work from a project page: they navigate to `/` and scroll to the section.

## Content model
`src/content/projects.ts` + `projects.schemas.ts` (zod; types from `z.infer`), one entry per project:
`slug, name, year, era ('hand'|'ai'), status ('live'|'retired'|'here'|'local'), kind, team ('solo'|'team'), credit?,
repoUrl, liveUrl?, demoLogin?, pitch, proofPoints[2], stack[], tile {image, size}, card {media},
hero {media, gallery[]}, highlights[4] (stat|shot union), problem?, built[], diagram?, eraPanel {text|bullets}`.
Tests: schema validates; slugs unique; exactly 8; years ascending; retired ⇒ no liveUrl; ai ⇒ eraPanel text present.
Era and status values are `as const` objects (`PROJECT_ERA`, `PROJECT_STATUS`).

## Assets
User supplies photos/videos (from their LinkedIn projects), one folder per project. Pipeline as existing
assets: `src/assets/projects/<slug>/` webp at 2–3 widths for tiles/cards/page; videos short, muted,
compressed (mp4/webm, poster image), lazy-loaded only on the page or when a card opens. hlid uses the
terminal replay (see below); lazy-apply uses its README diagrams (SVG/PNG copied into assets).

## Constraints (from project rules)
- Rain stays page-wide; section has no opaque bg / `isolate`; images under the rain at `-z-20` where
  they are background. Veils `z-20`, seams `z-30`.
- GSAP only via `useGSAP`; rAF/animations pause off-screen and when hidden; reduced motion: no flow,
  no spin, no tilt animation, static result.
- Files ≤ 200 lines; feature folder `src/features/projects/` (subfolders once >15 files); tuning in
  `src/config/projects.config.ts`; text in content.
- Journey's binary glyph helpers/config gain a second consumer → move the shared parts to global
  (`src/utils`, `src/config`) per the "second consumer" rule.
- a11y: axe clean; visible focus rings; card/sheet keyboard reachable; status changes polite.
- Phones: height-aware sizing (`fluidHeightSize`), five-phone `mobile-check`, overflow vs `viewportSize()`.
- Lighthouse/first paint unaffected: section images lazy; page chunk separate.

## Testing
Unit: schema/content, position no-overlap at 4 sizes, card placement util, prev/next wrap.
Component: tile focus opens card, Esc closes, sheet on phone, retired disables Live.
E2E: section renders 8 tiles; hover/focus card; click Open → `/projects/hlid`; back returns to the section;
direct load of `/projects/hlid`; unknown slug → 404; footer nav from a project page; axe on both;
mobile fit for section + page.

## Calls made after the builder check (Claude's, user may correct)
- **Hover vs tap by input, not width**: `(hover: hover) and (pointer: fine)` → hover/focus opens the card;
  otherwise a tap (click) opens it. Placement by width: side card from `md` up, bottom sheet below.
  So an iPad gets tap + side card; no device is hover-only.
- **Back to projects**: if the visitor came from home in this session, `navigate(-1)` so
  `ScrollRestoration` restores the exact spot; on a direct load it links to `/#projects` and scrolls to the
  section top, the same way footer nav already jumps mid-page (earlier sections behave as they do for footer jumps today).
- **How it works is a data-driven component** (`diagram: { nodes[{icon,title,text,never?}], }`, drawn in order
  with binary links; horizontal ≥ md, vertical below). Optional per project. hlid: three actors.
  lazy-apply: its three steps (Setup → Check → Compose) from its README. Images go in highlights/gallery instead.

## Decided with the user after the builder check
- **Ships complete (1a)**: build with placeholder content on the branch; the PR is opened only once the
  user's real content (media, years, pitches, "How AI helped") is in. The schema stays strict (every
  field required as listed); placeholders live only in the branch's content file and must be gone before
  the PR (a test fails on any `PLACEHOLDER` marker in `projects.ts`).
- **hlid demo = terminal replay (2)**: an animated terminal, built in code, replaying real lines from
  `hlid/samples/nodegoat` (copied into content as text, no API key, no video file). Plays when visible,
  pauses off-screen, static final frame under reduced motion. Reuse `components/Terminal` + typewriter.
  The card's media for hlid uses the same replay, shorter. lazy-apply uses its README diagrams as images.

## Left to the builder
Exact tilt/size/position numbers; card animation timing; how the load bar and decode are sequenced;
which Journey helpers move global; image widths. Mark each as tuning in config.

## Open on the user (content, not design)
- Photos/videos per project; confirm years.
- "How AI helped" text for the three AI projects; check drafted "What it taught me" bullets.
- Pitch + proof points per project (drafted by Claude, user edits).
