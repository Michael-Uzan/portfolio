# Codebase cleanup — design

## Why

The repo is shown to recruiters and reviewers, so it must read as professional, and the site must stay fast.
An audit (2026-12-11) found the code healthy (strict TS, size and style enforced by ESLint, timers cleaned
up, memo use targeted). This work fixes the few real gaps it found. Nothing else changes.

## Goals

- Ship less JS: no zod in the runtime bundle.
- Code follows its own rules: folder sizes, config location, no duplicates.
- Unused code and coverage are measurable, and stay measured in CI.
- Lighter first paint image.
- `.claude/` matches the code and automates the PR checklist.

## Non-goals / anti-goals

- No visual or behavior change. Any screenshot diff is a bug.
- No rewrites of working code for taste. "If it's okay, let it be."
- No new runtime dependency.
- No React Compiler, no `React.memo` sweep (no measured re-render problem).

## Approaches considered

1. **One big cleanup PR.** Fast to open, painful to review; one failure blocks all.
2. **Small themed PRs in order** (picked). Each reviewable alone, each passes CI alone, easy to revert.
3. **Tooling first, then fix whatever tools report.** Good for unused code, but zod and structure are
   already known; waiting on tools adds nothing. Folded into 2 as PR 2.

User picked: do all of them, professional + performance first.

## The PRs, in order

Each PR: branch from `origin/main`, full checks (`lint`, `typecheck`, `test`, `build`, `test:e2e`),
show result, user approves, commit, PR. Structure PRs move files only; no logic change in the same PR.

### 1. `perf/home-bundle`

Measured (source maps, 2026-12-11): the HomePage chunk (91 KB gz) is mostly zod (361 KB source),
vaul (77 KB) and qrcode (71 KB + dijkstrajs). None is needed for first paint.

**zod out:**

- `src/consts/stack.consts.ts`: `STACK_CATEGORY` `as const` (order = today's schema order).
- `stack.schemas.ts`: `z.enum(Object.values(STACK_CATEGORY))` (or a tuple derived in consts).
- `stack.utils.ts`: read the const; replace the `'frontend'` fallback with `STACK_CATEGORY.frontend`.
- Done when: `dist/assets/*.js` contains no `_zod`; report HomePage chunk size before/after.
- Guard: a test (or build check) that fails if a non-test, non-type file imports a value from
  `*.schemas.ts`. Builder's call: ESLint `no-restricted-imports` with `allowTypeImports` is preferred.

**qrcode and vaul load on demand:**

- `QrCode` loads with `React.lazy` when the blue panel opens (fallback keeps the same box size, so
  nothing shifts).
- The phone bottom sheet (`CardSheet`, vaul) loads with `React.lazy` on first tap; preload it on
  `pointerdown` so the sheet opens without a visible delay (preloading is not an action, so the
  "actions on click" rule holds).
- Done when: HomePage gz size reported before/after; e2e and mobile check unchanged.

**Lighthouse covers a project page too:** add one `/projects/:slug` URL to `lighthouserc.json`.

### 2. `chore/knip-coverage`

- Add `knip` (devDep), `knip.json` if defaults miss entries, script `pnpm knip`, CI step in `quality`.
- Add `@vitest/coverage-v8`, script `pnpm test:coverage`. No threshold yet: record the baseline in the PR.
- Remove what knip reports as unused (files, exports, deps), after checking each one is truly unused.
- Add unit tests for untested pure utils: `canvas.utils`, `useSpoonBend.utils`, `useBulletDrift.utils`,
  `tapHint.utils`, `heading.utils`, `ending.utils`.

### 3. `refactor/dedupe`

- One shared hook (e.g. `src/hooks/useSteps.ts`): ticks 1..N every `stepMs` while `play`, returns the
  step or `null` when done/at rest. `useTypedText`, `useDecodeText`, `useCountUp` use it. Same output,
  same timing; existing tests must pass unchanged, plus a test for the new hook.
- `bulletGroups.utils.ts` uses `clamp` from `@/utils/math.utils`.
- `src/lib/gsap.ts` registers `ScrollTrigger` and `useGSAP` once and re-exports; the 12 call sites import
  from it. If tests rely on per-file registration, keep behavior equal.

### 4. `refactor/feature-folders`

- `choosePill/` (27 files) → subject subfolders like `journey/` (builder picks names, e.g. `pill/`,
  `panel/`, `burst/`); section component stays at root.
- `about/` (18 files) → same treatment.
- `content/` → `content/projects/` holds `projects.ts`, schemas, images, `projectShot`, `projectData/`.
  Other content files stay.
- `features/home/home.config.ts` → `src/config/home.config.ts`.
- Rule change (naming-structure.md): feature tuning lives in `src/config/<feature>.config.ts` even with
  one consumer (content and `sectionShell.config` read it, so it can't live inside the feature).

### 5. `chore/deps-assets-headers`

- `pnpm update` (patch/minor only), then all checks.
- Re-encode `portrait-320/448.webp` at lower quality; target ≤ 60 KB for 448 with no visible loss
  (show before/after to user). Lighthouse CI must stay green.

- Security headers in `vercel.json` for all routes: `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`,
  `Permissions-Policy` (camera, mic, geolocation off). No CSP: inline fonts and GSAP inline styles
  would need `unsafe-inline`, so it adds little; revisit only if asked.
- `.github/dependabot.yml`: monthly, npm minor+patch grouped into one PR, plus GitHub Actions.

### 6. `chore/claude-setup`

- New project skill `.claude/skills/pr-ready/`: runs workflow steps 4–7 in order (checks, rules diff,
  README table, mobile-check when UI changed) and drafts the PR body in the required format.
- `CLAUDE.md`: shorten the feature tour to a few lines; full description lives in README.
- `workflow.md`: add `pnpm knip` to pre-commit checks.
- Delete empty `.claude/worktrees/`.

## Left to the builder

Exact subfolder names, the shared hook's name, the import-guard mechanism, image quality setting
(within the target). Any call outside this doc goes back to the user.
