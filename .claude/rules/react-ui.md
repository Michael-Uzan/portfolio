# React & UI

## Primitives

- Clickable things use `Button` from `@/components/ui/button`. Card-like tiles use
  `variant="ghost" size="none"` and override layout with `className`.
- Add new primitives with the shadcn CLI into `src/components/ui/`.
- Merge classes with `cn` (`@/lib/utils`) — it resolves Tailwind conflicts.
  Generated shadcn files in `components/ui/` import `cn` from `'cn'` directly; app code uses `@/lib/utils`.
- The ghost `Button` sets `dark:hover:bg-accent/50`, which `cn` does not drop for a plain `hover:bg-…`. A custom
  hover background also needs its `dark:hover:` twin, or it turns gray on hover.

## JSX conditionals

- Conditional rendering is a ternary with `null`, never `&&`:

  ```tsx
  <p>{showCursor ? <Cursor /> : null}</p>
  ```

  Not `<p>{showCursor && <Cursor />}</p>`. Enforced by ESLint.

## Accessibility

- Semantic elements first (`button`, `nav`, `ol`); `aria-*` only where semantics fall short.
- Decorative visuals get `aria-hidden="true"`.
- Changing content the user should hear → `aria-live="polite"`.
- Every interactive element is reachable by keyboard and has a visible focus ring.
- `pnpm test:e2e` runs an axe scan; it must stay clean.
- Dimmed text on the dark panels stays at `text-white/60` or brighter: `/40` fails axe contrast.

## Motion

- GSAP only through `useGSAP` with `scope` and `revertOnUpdate` when inputs change.
- Import GSAP from `@/lib/gsap`; a file using `ScrollTrigger` or a `scrollTrigger:` option also imports `@/lib/scrollTrigger`
  (separate so it stays out of the entry chunk).
- Respect `usePrefersReducedMotion()`: no scroll pinning or animation; show a static result.
- Canvas / rAF loops pause when the tab is hidden or the element is off-screen.
- A child's `useGSAP` runs before the parent's refs attach: trigger on the child's own element, not a ref passed down.
- The page-wide rain is one fixed canvas at `-z-10` (black backdrop `-z-30`). A section must not use
  `isolate` or an opaque background, or it covers the rain; put section images at `-z-20` so the rain
  falls over them. Exception: Home is `isolate` on purpose, so its scroll veil can black out the rain.
- To recolour the rain over a region, mark it `data-rain-band` (`data-rain-dim="left|right"` fades a side). The same
  canvas adds short columns there; never draw a second rain.
- A lazy component's `Suspense` fallback holds the same space as the real one. A late layout shift moves the
  scroll position, which cancels a running GSAP `scrollTo` (`autoKill`).
- Actions fire on `click`, never on `pointerdown` / `touchstart`. A press may only pause something:
  on a phone a touch that turns into a scroll must not trigger anything (the browser sends
  `pointercancel`, not `click`).
- Floating items placed in percent (bullets, badges) live in a max-width strip so they stay near the
  subject on wide screens, and a test checks they cannot touch at phone, tablet, desktop and
  ultrawide sizes.
- `RainDecode` is the shared curtain: `-z-20` to uncover an image (Neo), `z-10` to uncover text (About, Projects).
  It runs on scroll (`DecodeScroll`) or on a timer (`DecodeTime`, the project page load-in).
- A section that can be taller than the screen anchors its fade to its bottom edge (`ABOUT_FADE`), so it
  never blurs while being read.
- Content sections after Home render through `SectionShell`. A new section:
  1. Adds an entry to `SECTION_SHELLS` (`src/config/sectionShell.config.ts`): heading, `eyebrowRabbit`,
     `rainRabbit`, `fade`. Use `headingPlacement: section` only when the section reveals or animates its
     heading itself (Bullet Time, About); then it renders `SectionHeading` with `rabbit` and the eyebrow `playRootMargin`
     must match when the heading is actually visible.
  2. Passes `fadeRefs`: one ref per layer to blur. A layer holding a `-z-20` image gets its own ref,
     because a `filter` on a shared wrapper lifts the image above the rain.
  3. Goes between `RabbitSeam`s in `HomePage`: `kind="fall"` between sections, and the one `kind="land"`
     seam sits right before Journey, which picks the rabbit up at `HANDOFF.line` (`src/config/handoff.config.ts`). Sections after Journey get `fall` seams. Never a seam on Home's
     bottom edge: Home has the rabbit button.
- Stacking: section veils are `z-20`, the falling rabbit and its trail `z-30`. Keep section overlays
  below `z-30` near the seams, and keep seams and sections free of z-index / `isolate` so these
  compete in the page's root stacking context.

## Phones

- Phone heights range ~660–880px at similar widths. A screen-filling section sizes by height too, not
  only by width: fluid `clamp()` sizes from config (see `HOME_FLUID` / `fluidHeightSize`), capped by vw
  for text. Too big cuts content off on short phones; too small leaves empty space on tall ones.
- `cn` drops an earlier `leading-*` when a later class sets font-size. Re-add `leading-*` after it.
- Bebas Neue and VT323 are inlined into the CSS (`vite.config.ts`). Don't move them to `public/` or use
  `font-display: optional`: phones then change font between reloads. Inter is a separate file, so
  text-fit checks block the woff2 (see `e2e/mobile-about.spec.ts`).
- An inlined font goes in `FIRST_PAINT_FONTS` too: `data:` fonts decode async, and a first render without
  them paints the title one frame late, which fails Lighthouse.
- Phone overflow checks compare against `page.viewportSize()`, not `innerWidth`: mobile emulation widens
  `innerWidth` to fit overflowing content, so the check passes while content is cut off.

## Content

- Site content lives in `src/content/` and is validated by zod schemas in tests.
- Types for content come from `z.infer` of the schema — don't hand-write them.

## Hooks

- Shared hooks in `src/hooks/`; feature hooks inside the feature folder.
- Hook files hold orchestration; the steps go in `<hook>.utils.ts`.
