# Codebase Cleanup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Smaller home bundle, code that follows its own rules, measurable unused code and coverage, and a `.claude/` setup that matches the code, with zero visual or behavior change.

**Architecture:** Six themed PRs, in order, each on its own branch and each passing CI alone. Logic changes come with tests first; structure PRs move files only.

**Tech Stack:** Vite 8, React 19, TypeScript strict, zod 4, GSAP, Vitest, Playwright, ESLint 9, pnpm.

**Spec:** `docs/superpowers/specs/2026-12-11-codebase-cleanup-design.md`

## Global Constraints

- No visual or behavior change. Any screenshot diff is a bug.
- No new runtime dependency (devDeps allowed: `knip`, `@vitest/coverage-v8`).
- No React Compiler, no `React.memo` sweep.
- Structure PRs move files only: no logic change in the same PR.
- Every PR: branch from `origin/main` (if the previous PR is not merged yet, branch from it and say so in the PR body), named as in the spec.
- Before showing a PR: `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e`. UI-touching PRs (1, 4) also run the `mobile-check` skill.
- Show the result to the user and wait for approval before every commit (workflow.md step 5). Commit, push, `gh pr create` only after approval. Never merge.
- Follow `.claude/rules/*` (arrow-const components, function declarations for logic, no `&&` in JSX, `.utils.ts` functions only, ≤200 lines).
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`; PR bodies end with `🤖 Generated with [Claude Code](https://claude.com/claude-code)` and follow the workflow.md PR body format.

## Review Focus

1. Lazy `CardSheet` on phones: first tap must still open the sheet, and closing must still return focus to the tile (`onClosed={focus.refocus}`). Test in Task 2.
2. Lazy `QrCode`: the share panel must not shift height when the QR arrives. Test in Task 2 (fallback has the same `size-24` box).
3. `useSteps` refactor: typed text must start empty when `play` is on at mount (not flash the full text), and count-up/decode must show the final value when `play` turns off mid-run. Characterization tests in Task 5, written before the refactor.
4. `src/lib/gsap.ts`: `ScrollToPlugin` must still be registered before `scroll.utils` scrolls (Footer nav, Back to top). Covered by existing e2e nav specs; run them in Task 6.
5. Folder moves: Vite import paths and lazy `import()` paths after moves (a broken dynamic import only fails at runtime). Task 7 runs `pnpm build && pnpm test:e2e`.

---

## PR 1 — `perf/home-bundle`

### Task 1: zod out of the runtime bundle

**Files:**
- Create: `src/consts/stack.consts.ts`
- Modify: `src/content/stack.schemas.ts`, `src/features/stackInvaders/stack.utils.ts`, `eslint.config.js`
- Test: `src/features/stackInvaders/stack.utils.test.ts`

**Interfaces:**
- Produces: `STACK_CATEGORY` (`{ ai, frontend, backend, workflow, languages }` as const, key = value, this order) and `STACK_CATEGORIES` (`Object.values(STACK_CATEGORY)`) in `src/consts/stack.consts.ts`.

- [ ] **Step 1:** Create branch `perf/home-bundle` from `origin/main`. Record baseline: `pnpm build`, then `gzip -c dist/assets/HomePage-*.js | wc -c` and `grep -c _zod dist/assets/*.js`.
- [ ] **Step 2: Failing test** in `stack.utils.test.ts`: `groupByCategory` returns groups in `STACK_CATEGORIES` order (import from `@/consts/stack.consts`). Run `pnpm vitest run src/features/stackInvaders/stack.utils.test.ts` → FAIL (module missing).
- [ ] **Step 3:** Add `stack.consts.ts`. `stack.schemas.ts`: `stackCategorySchema = z.enum(STACK_CATEGORY)` (zod 4 accepts an enum-like object; keep the order comment). `stack.utils.ts`: drop the schema import, iterate `STACK_CATEGORIES`, fallback `STACK_CATEGORY.frontend`.
- [ ] **Step 4:** Run the test → PASS.
- [ ] **Step 5:** Guard in `eslint.config.js`: `no-restricted-imports` with `patterns: [{ regex: '\\.schemas$', allowTypeImports: true, message: 'Schemas are for tests and types: runtime code must not ship zod.' }]` for `**/*.{ts,tsx}`, turned off for `src/content/**`, `src/types/**` and `**/*.test.{ts,tsx}`. `pnpm lint` → clean.
- [ ] **Step 6:** `pnpm build`; `grep -c _zod dist/assets/*.js` → all `0`. Record new HomePage gz size.

### Task 2: qrcode and vaul load on demand

**Files:**
- Create: `src/features/choosePill/qrPath.ts` (+ move its test cases to `qrPath.test.ts`), `src/features/choosePill/LazyQrCode.ts`, `src/features/projects/card/LazyCardSheet.ts`
- Modify: `choosePill.utils.ts` (remove `qrPath` and the `qrcode` import), `choosePill.utils.test.ts`, `QrCode.tsx`, `ShareActions.tsx`, `constellation/Constellation.tsx`, `constellation/ProjectTile.tsx` (preload), `lighthouserc.json`
- Test: `src/features/projects/card/card.test.tsx`, `src/features/choosePill/ChoosePillSection.test.tsx`

**Interfaces:**
- Produces: `qrPath(text: string): { size: number; d: string }` in `qrPath.ts` (body unchanged). `LazyQrCode`, `LazyCardSheet` (same props as originals) built like `components/Footer/LazyFooterQuote.ts`. `preloadCardSheet(): void` exported from `LazyCardSheet.ts` (calls the same `import()`; a function in a non-`.utils` module is fine).

- [ ] **Step 1:** Move `qrPath` to `qrPath.ts` with its tests; `pnpm vitest run src/features/choosePill` → PASS.
- [ ] **Step 2: Tests first.**
  - `card.test.tsx`: on a phone viewport, tapping a tile opens the sheet — switch to `await screen.findByRole('dialog')`; after closing, focus returns to the tile (Review Focus 1).
  - `ChoosePillSection.test.tsx`: after choosing blue, `await screen.findByRole('img', { name: <qrLabel> })`; while loading, the fallback element has class `size-24` (Review Focus 2).
  Run → existing sync assertions may fail once lazy lands; that is expected.
- [ ] **Step 3:** `ShareActions` renders `<Suspense fallback={<div className="size-24" aria-hidden="true" />}><LazyQrCode … /></Suspense>`. `Constellation` renders `LazyCardSheet` inside `Suspense fallback={null}`, only once a project has been focused on a phone (so the chunk is not fetched on load). Tile calls `preloadCardSheet()` on `pointerdown` (preload only; the open still fires on `click`).
- [ ] **Step 4:** `pnpm test` → PASS.
- [ ] **Step 5:** `lighthouserc.json`: add `"http://localhost/projects/lazy-apply"` to `collect.url` (Vercel rewrites do not apply to `staticDistDir`; if lhci 404s, switch `collect` to `startServerCommand: "pnpm preview"` with `http://localhost:4173/…` URLs).
- [ ] **Step 6:** `pnpm build`; confirm `qrcode` and `vaul` sources sit in their own chunks (sourcemap check from the audit, or `grep -l dijkstra dist/assets/*.js` ≠ HomePage). Record HomePage gz before/after.
- [ ] **Step 7:** Full checks + `mobile-check`. Add spec + this plan to the commit. Show the user the size table; on approval commit `perf: trim the home bundle (zod, qrcode, vaul)` and open the PR.

---

## PR 2 — `chore/knip-coverage`

### Task 3: knip and coverage

**Files:** `package.json`, `knip.json` (only if defaults miss entries), `vitest.config`/`vite.config.ts` (coverage block), `.github/workflows/ci.yml`

- [ ] **Step 1:** `pnpm add -D knip @vitest/coverage-v8`. Scripts: `"knip": "knip"`, `"test:coverage": "vitest run --coverage"`. Coverage: provider `v8`, `include: ['src/**']`, exclude tests, `src/test/**`, `src/components/ui/**`; reporters `text-summary` + `html`. Add `coverage` to `.gitignore` (already in ESLint ignores).
- [ ] **Step 2:** `pnpm knip`. For each finding, grep to confirm it is unused (lazy `import()`, CSS `@import`, Vite plugins, Playwright configs are false-positive risks; add those to `knip.json` `entry`/`ignore` instead). Delete what is truly unused.
- [ ] **Step 3:** `pnpm knip` → no findings. Add `- run: pnpm knip` after `pnpm lint` in the `quality` job.
- [ ] **Step 4:** `pnpm test:coverage`; note the statements/branches baseline for the PR body. No threshold.

### Task 4: tests for untested pure utils

**Files (tests, next to source):** `src/utils/canvas.utils.test.ts`, `src/features/bulletTime/bullets/tapHint.utils.test.ts`, `src/components/SectionShell/heading/heading.utils.test.ts`, `src/features/journey/ending/ending.utils.test.ts`, `src/features/bulletTime/bullets/useBulletDrift.utils.test.ts`, `src/components/Footer/useSpoonBend.utils.test.ts`

- [ ] **Step 1:** Write the tests:
  - `resizeCanvas`: with `devicePixelRatio = 2`, `clientWidth 100`, `clientHeight 50` → `canvas.width 200`, `height 100`, returns `{ width: 100, height: 50 }`, `ctx.setTransform` called with `(2,0,0,2,0,0)`; `devicePixelRatio = 0` → treated as 1.
  - `tapHintTarget`: `stopsEver 0` → group at `TAP_HINT.slotIndex` with `tapHintLabels.first`; that group already stopped → null; `stopsEver 1` → first unstopped of `TAP_HINT.secondSlotIndexes` with `tapHintLabels.again`; `stopsEver 2` → null.
  - `splitHalfStyle`: `glowPx 0` → `textShadow 'none'`; `glowPx 6` → `'0 0 6px <color>'`; `clipPath` passed through.
  - `currentYear`: with `vi.setSystemTime(new Date('2030-06-01'))` → `2030`.
  - `createGroupTweens`: unknown group id → `[]`; DOM with one group and two dots (one `pulse: true`) → `2 + 2*2 + 1 = 7` tweens; kill them after.
  - `bendLines`: root with 2 `[data-quote-line]` × 3 letters → `gsap.getTweensOf(letters)` non-empty for each line; root with no lines → no throw.
- [ ] **Step 2:** `pnpm vitest run <files>` → PASS (these pin current behavior; if one fails, the test is wrong, not the code — check before changing either).
- [ ] **Step 3:** Full checks; show user coverage delta and knip removals; on approval commit `chore: add knip and coverage, test untested utils` and open the PR (body names both new devDeps and why).

---

## PR 3 — `refactor/dedupe`

### Task 5: shared `useSteps` hook

**Files:**
- Create: `src/hooks/useSteps.ts`, `src/hooks/useSteps.test.ts`, tests `src/components/TextEffects/useTypedText.test.ts`, `useDecodeText.test.ts`, `src/components/CountUp/useCountUp.test.ts`
- Modify: `useTypedText.ts`, `useDecodeText.ts`, `useCountUp.ts`

**Interfaces:**
- Produces: `useSteps(total: number, stepMs: number, play: boolean, options?: { onDone?: () => void; startAtZero?: boolean; resetOnStop?: boolean }): number | null` — `null` = at rest/done; while running returns `1..total-1` after each tick (`0` before the first tick when `startAtZero`); calls `onDone` once when it reaches `total`; clears its interval on cleanup.

- [ ] **Step 1: Characterization tests** (fake timers, `renderHook`) for the three hooks as they are today:
  - `useTypedText('abc', true)` → `''` at mount, `'a'` after `charMs`, `'abc'` after `3*charMs`, `onDone` called once; `play false` → `'abc'`.
  - `useDecodeText('abc', true)` → `'abc'` at mount, scrambled (length 3) mid-run, `'abc'` when done; rerender with `play false` mid-run → `'abc'`.
  - `useCountUp(28, true)` → `28` at mount, `1` after `stepMs`, `28` at end; `play false` mid-run → `28`; `useCountUp(0.11, true)` steps by `0.01`.
  Run → PASS on current code.
- [ ] **Step 2:** `useSteps.test.ts` covering the interface above (incl. `onDone` once, cleanup clears the interval). Run → FAIL.
- [ ] **Step 3:** Implement `useSteps`; rewrite the three hooks on it (typed: `startAtZero`; decode and count-up: `resetOnStop`). Each hook body becomes: compute total → `useSteps` → map step to output.
- [ ] **Step 4:** `pnpm test` → all PASS, characterization tests unchanged.

### Task 6: small duplicates

**Files:** Create `src/lib/gsap.ts`; modify `bulletGroups.utils.ts` and the 12 files that call `gsap.registerPlugin`.

**Interfaces:** `src/lib/gsap.ts` registers `ScrollTrigger`, `ScrollToPlugin`, `useGSAP` once and re-exports `gsap`, `ScrollTrigger`, `useGSAP`.

- [ ] **Step 1:** `bulletGroups.utils.ts`: delete private `clamp`, import from `@/utils/math.utils`. `pnpm vitest run src/features/bulletTime` → PASS.
- [ ] **Step 2:** Add `src/lib/gsap.ts`; each of the 12 files imports `gsap`/`ScrollTrigger`/`useGSAP` from `@/lib/gsap` and drops its `registerPlugin` line. Check `src/test/` mocks still apply (if a test mocks `'gsap'`, the re-export keeps working; adjust only if a test fails).
- [ ] **Step 3:** `pnpm build`; confirm main `index-*.js` gz size did not grow by more than ~1 KB (ScrollTrigger/ScrollToPlugin were already in it). Full checks incl. e2e (Review Focus 4).
- [ ] **Step 4:** Show user; on approval commit `refactor: share the step loop, clamp and gsap setup` and open the PR.

---

## PR 4 — `refactor/feature-folders`

### Task 7: move files (no logic change)

Use `git mv` so history follows. Update imports only.

- [ ] **Step 1 — `choosePill/`:** root keeps `ChoosePillSection(.test).tsx`, `choosePill.{consts,css,styles,types,utils(.test)}.ts`, `usePillStatus.ts`. Then:
  - `pill/`: `PillCapsule`, `PillChoices`, `PillStage`, `usePillSway(.utils)(.test)`, `pillSpots.test.ts`
  - `burst/`: `PillBurst`, `pillBurst.utils(.test)`
  - `panel/`: `PillPanel`, `MailActions`, `ShareActions`, `QrCode`, `LazyQrCode`, `qrPath(.test)`, `useRevealPanel(.utils)(.test)`
- [ ] **Step 2 — `about/`:** root keeps `AboutSection(.test)`, `about.{consts,css,styles,types,utils(.test)}`, `useArrived`, `useVisitCount(.test)`. `text/`: `DecodedWord`, `HighlightedText`, `OffScreenLine`, `StableDecode`. `cards/`: `AboutCard`, `AboutContent`, `AboutIntro`.
- [ ] **Step 3 — `content/projects/`:** move `projects.ts`, `projects.schemas(.test).ts`, `projects.test.ts`, `projects.images.ts`, `projectShot.ts`, `projectData/` → `src/content/projects/` (drop no suffixes). Update `@/content/projects*` imports.
- [ ] **Step 4:** `features/home/home.config.ts` → `src/config/home.config.ts`.
- [ ] **Step 5:** Rules: `naming-structure.md` "Global vs local" gets: "Feature tuning lives in `src/config/<feature>.config.ts` even with one consumer: content and `sectionShell.config` read it. Shared components may keep a local `<name>.config.ts` (`Footer/footer.config.ts`)." Update `CLAUDE.md` Structure block if a listed path moved. Check README folder lists (workflow README table: structure change → fix what is now wrong).
- [ ] **Step 6:** `pnpm knip` (no new unused), full checks incl. `pnpm build && pnpm test:e2e` (Review Focus 5) and `mobile-check`. Show user the new tree; on approval commit `refactor: split choosePill and about into subfolders, group project content` and open the PR.

---

## PR 5 — `chore/deps-assets-headers`

### Task 8: deps, portrait, headers, Dependabot

**Files:** `package.json`, `pnpm-lock.yaml`, `src/assets/profile/portrait-{320,448}.webp`, `vercel.json`, `.github/dependabot.yml`

- [ ] **Step 1:** Ask the user to update local Node to ≥ 22.22 (engines). `pnpm update` (respects `^`, so minor/patch only). Full checks.
- [ ] **Step 2:** Portrait: there is no source original, only the webp. Try `cwebp -q 72 -m 6 -sharp_yuv in.webp -o out.webp` for both sizes into the scratchpad; target 448 ≤ 60 KB. Show the user before/after side by side. Replace only if they see no loss; otherwise ask them for the original photo or skip.
- [ ] **Step 3:** `vercel.json` add a `"source": "/(.*)"` headers entry: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`. Keep the existing `/assets` cache entry.
- [ ] **Step 4:** `.github/dependabot.yml`: `version: 2`; `npm` at `/`, `interval: monthly`, one group `minor-and-patch` with `update-types: [minor, patch]`; `github-actions` at `/`, monthly.
- [ ] **Step 5:** Full checks + Lighthouse CI on the PR. Show user; on approval commit `chore: update deps, lighten portrait, add security headers and dependabot` and open the PR. Verify headers on the Vercel preview with `curl -sI <preview-url>`.

---

## PR 6 — `chore/claude-setup`

### Task 9: `.claude` updates

**Files:** Create `.claude/skills/pr-ready/SKILL.md`; modify `CLAUDE.md`, `.claude/rules/workflow.md`, `README.md` (only if the feature tour moves there); delete `.claude/worktrees/`.

- [ ] **Step 1:** `pr-ready` skill (frontmatter `name`, `description`: "Use before asking to commit or opening a PR in this repo"). Steps, in order: run `pnpm lint && pnpm typecheck && pnpm test && pnpm knip`; if UI/animation changed, `pnpm build && pnpm test:e2e` and invoke `mobile-check`; diff vs `CLAUDE.md` + `.claude/rules/` (workflow step 6); pick the README row from the workflow table; draft the PR body in the exact format (1-3 bullets, `.claude:` line, `README:` line, `Verified:` line, attribution line). It drafts and shows; it never commits, pushes or merges.
- [ ] **Step 2:** `CLAUDE.md`: cut the opening feature tour to ≤ 5 lines (what the site is, sections in order, one line on the rabbit/rain motif). Move any detail lost into README if README lacks it.
- [ ] **Step 3:** `workflow.md` step 4: add `pnpm knip`; step 4/6 mention the `pr-ready` skill. Delete the empty `.claude/worktrees/`.
- [ ] **Step 4:** Test the skill by running it on this branch; the PR body it drafts is the one used. Show user; on approval commit `docs(claude): add pr-ready skill and trim CLAUDE.md` and open the PR.
