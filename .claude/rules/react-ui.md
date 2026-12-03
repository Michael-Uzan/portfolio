# React & UI

## Primitives

- Clickable things use `Button` from `@/components/ui/button`. Card-like tiles use
  `variant="ghost" size="none"` and override layout with `className`.
- Add new primitives with the shadcn CLI into `src/components/ui/`.
- Merge classes with `cn` (`@/lib/utils`) — it resolves Tailwind conflicts.
  Generated shadcn files in `components/ui/` import `cn` from `'cn'` directly; app code uses `@/lib/utils`.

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

## Motion

- GSAP only through `useGSAP` with `scope` and `revertOnUpdate` when inputs change.
- Respect `usePrefersReducedMotion()`: no scroll pinning or animation; show a static result.
- Canvas / rAF loops pause when the tab is hidden or the element is off-screen.
- A child's `useGSAP` runs before the parent's refs attach: trigger on the child's own element, not a ref passed down.
- The page-wide rain is one fixed canvas at `-z-10` (black backdrop `-z-30`). A section must not use
  `isolate` or an opaque background, or it covers the rain; put section images at `-z-20` so the rain
  falls over them. Exception: Home is `isolate` on purpose, so its scroll veil can black out the rain.
- Actions fire on `click`, never on `pointerdown` / `touchstart`. A press may only pause something:
  on a phone a touch that turns into a scroll must not trigger anything (the browser sends
  `pointercancel`, not `click`).
- Floating items placed in percent (bullets, badges) live in a max-width strip so they stay near the
  subject on wide screens, and a test checks they cannot touch at phone, tablet, desktop and
  ultrawide sizes.
- Content sections after Home render through `SectionShell` with an entry in `SECTION_SHELLS`
  (heading, eyebrow rabbit, rain rabbit, fade). Put a `RabbitSeam` between sections, never on Home's
  bottom edge (Home has the rabbit button). Blur layers holding a -z-20 image separately via `fadeRefs`.

## Phones

- Phone heights range ~660–880px at similar widths. A screen-filling section sizes by height too, not
  only by width: fluid `clamp()` sizes from config (see `HOME_FLUID` / `fluidHeightSize`), capped by vw
  for text. Too big cuts content off on short phones; too small leaves empty space on tall ones.
- `cn` drops an earlier `leading-*` when a later class sets font-size. Re-add `leading-*` after it.

## Content

- Site content lives in `src/content/` and is validated by zod schemas in tests.
- Types for content come from `z.infer` of the schema — don't hand-write them.

## Hooks

- Shared hooks in `src/hooks/`; feature hooks inside the feature folder.
- Hook files hold orchestration; the steps go in `<hook>.utils.ts`.
