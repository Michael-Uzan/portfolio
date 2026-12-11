# PWA: Installable and Offline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** After one online visit the whole site (except demo videos) works offline, the footer says so with an
Install button where the browser offers one, and connection loss/return is announced in the terminal voice.

**Architecture:** `vite-plugin-pwa` in `generateSW` mode builds the manifest and a Workbox service worker that
precaches every built file except `.mp4` and answers navigations with `index.html`. Registration uses
`registerType: 'prompt'` with no prompt UI, so a new worker waits until all tabs close (no `skipWaiting`). React
reads browser state (online, service worker ready, `beforeinstallprompt`) through small hooks; the UI is two
components in `src/components/Pwa/` plus an offline note in `HeroVideo`.

**Tech Stack:** Vite · React 19 · TypeScript strict · `vite-plugin-pwa` + `workbox-window` (dev deps) · Vitest ·
Playwright.

**Spec:** `docs/superpowers/specs/2026-12-11-pwa-offline-design.md`

## Global Constraints

- No commits until Task 6 Step 6 approval (`.claude/rules/workflow.md`): tasks end in local checkpoints.
- Start only after PR #69 (`docs/seo-share-meta`) is merged; branch `feat/pwa-offline` from `origin/main`.
  Reuse its `public/favicon.ico` and `public/apple-touch-icon.png`; do not regenerate them.
- Never cache `.mp4`. The worker must not touch video requests.
- No `skipWaiting`, no update prompt (`clientsClaim: true` is allowed: see spec Updates), no reload except the one stale-chunk safety net.
- Manifest: `name` `Michael Uzan · AI Engineer`, `short_name` `Michael Uzan`, `display` `standalone`,
  `background_color` and `theme_color` `#0a0a0a`, icons 192, 512, maskable 512 from `public/favicon.svg`.
- Copy, exact: badge `● cached · works offline`; install label `Install`; lost `> signal lost. running from local cache.`;
  back `> reconnected.`; video `> video needs a connection.`
- No install popup or banner. Install button only after `beforeinstallprompt` fires.
- Badge only after a service worker is active (precache done). Never before, never when unsupported.
- Project rules: strings in `.consts.ts` as `as const`, tuning in `src/config/`, types in `.types.ts`, JSX
  conditionals as ternary with `null`, `aria-live="polite"` for announcements, `text-white/60` or brighter,
  overlays below `z-30`, ≤200-line files, `usePrefersReducedMotion()` disables the slide.
- Service worker stays off in `pnpm dev` (plugin default).
- Lighthouse CI scores (`lighthouserc.json`) must not drop; axe stays clean.

## Review Focus

1. **Page opened while already offline** (from cache): the lost message shows immediately, not only on a later
   `offline` event. Pinned in Task 3 (`starts in lost when navigator.onLine is false`).
2. **Flapping connection** (offline → online → offline within the reconnected fade): the stale fade timer must
   not hide the new lost message. Pinned in Task 3 (`a drop during the reconnected fade stays lost`).
3. **Stale-chunk reload loop:** a chunk that keeps failing must reload once per session, not forever. Pinned in
   Task 2 (`reloads at most once per session`).
4. **Install accepted or dismissed:** the saved prompt is single-use, so the button must disappear after either
   outcome and after `appinstalled`. Pinned in Task 4 (`hides after the prompt is used`, `hides on appinstalled`).
5. **Video error while online** (bad network, not offline): no offline note, no claim it needs a connection.
   Pinned in Task 5 (`shows no note when the video fails online`).

---

### Task 1: Plugin, manifest, icons, headers

**Files:**
- Modify: `package.json` (dev deps `vite-plugin-pwa`, `workbox-window`), `vite.config.ts`, `vercel.json`,
  `tsconfig.app.json` (`types` adds `vite-plugin-pwa/client`)
- Create: `src/config/pwa.config.ts`, `src/consts/pwa.consts.ts`, `public/pwa-192.png`, `public/pwa-512.png`,
  `public/pwa-maskable-512.png`
- Test: `src/config/pwa.config.test.ts`

**Interfaces:**
- Produces: `PWA_TEXT` (`as const`: `badge`, `install`, `lost`, `reconnected`, `videoOffline`) and
  `PWA_APP_NAME` / `PWA_SHORT_NAME` in `pwa.consts.ts`; `PWA_MANIFEST` (a `ManifestOptions`-shaped object),
  `PWA_PRECACHE` (`{ globPatterns, globIgnores }`), `PWA_TIMING` (`{ reconnectedMs: 3000 }`) in `pwa.config.ts`.
  `pwa.config.ts` imports `pwa.consts.ts` by **relative** path, because `vite.config.ts` imports it and the `@/`
  alias is not available there.

- [ ] **Step 1: Confirm #69 merged and branch**

Run: `gh pr view 69 --json state -q .state` → Expected: `MERGED`. Then
`git fetch origin && git switch -c feat/pwa-offline origin/main`. If not merged, stop and ask Michael.

- [ ] **Step 2: Write the failing test** `src/config/pwa.config.test.ts`

```ts
describe('pwa manifest', () => {
  it('names the app', () => {
    expect(PWA_MANIFEST.name).toBe('Michael Uzan · AI Engineer');
    expect(PWA_MANIFEST.short_name).toBe('Michael Uzan');
    expect(PWA_MANIFEST.short_name.length).toBeLessThanOrEqual(12);
  });
  it('is standalone on black', () => {
    expect(PWA_MANIFEST.display).toBe('standalone');
    expect(PWA_MANIFEST.background_color).toBe('#0a0a0a');
    expect(PWA_MANIFEST.theme_color).toBe('#0a0a0a');
  });
  it('matches the theme-color meta in index.html', () => { /* parse index.html, compare */ });
  it.each([
    ['pwa-192.png', 192, undefined],
    ['pwa-512.png', 512, undefined],
    ['pwa-maskable-512.png', 512, 'maskable'],
  ])('lists %s at %ipx and the file has that size', (file, size, purpose) => {
    // manifest entry exists with sizes `${size}x${size}`, type image/png, purpose
    // PNG width/height read at offsets 16/20 equal size (same reader as src/consts/favicon.test.ts)
  });
  it('never precaches video', () => {
    expect(PWA_PRECACHE.globIgnores).toContain('**/*.mp4');
  });
});
```

- [ ] **Step 3: Run it** — `pnpm vitest run src/config/pwa.config.test.ts` → FAIL (module not found).

- [ ] **Step 4: Add deps, consts, config, icons**

`pnpm add -D vite-plugin-pwa workbox-window`. Write the consts and config with the exact values above.
`PWA_PRECACHE.globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,webp,avif,ico,woff2,webmanifest}']`.
Icons: render `public/favicon.svg` to PNG (one-off script in the scratchpad with Playwright, or
`@vite-pwa/assets-generator` via `pnpm dlx`; nothing new added to the repo). Maskable: the mark inside the
central 80% safe zone on a `#0a0a0a` square. Each file under ~30 KB.

- [ ] **Step 5: Wire the plugin** in `vite.config.ts`

```ts
VitePWA({
  registerType: 'prompt',   // no skipWaiting: new worker waits for all tabs to close
  injectRegister: false,    // registered from main.tsx (Task 2)
  manifest: PWA_MANIFEST,
  workbox: { ...PWA_PRECACHE, navigateFallback: '/index.html', cleanupOutdatedCaches: true },
})
```

No `runtimeCaching`. `vercel.json`: add a headers entry for `/sw.js` and `/manifest.webmanifest` with
`Cache-Control: no-cache`.

- [ ] **Step 6: Verify**

`pnpm vitest run src/config/pwa.config.test.ts` → PASS. `pnpm build`, then
`grep -c '\.mp4' dist/sw.js` → `0`, `grep -c 'index.html' dist/sw.js` → ≥1, `grep -c skipWaiting dist/sw.js`
→ only the message-handler form (`addEventListener("message"`…), never an unconditional `self.skipWaiting()`
at install. `pnpm lint && pnpm typecheck && pnpm knip` → clean (if knip flags the virtual module or
`workbox-window`, add the narrowest `ignoreDependencies` entry with a comment).

- [ ] **Step 7: Checkpoint** — no commit yet (repo rule: commit only after Michael has seen the result). Suggested message for the final history: `feat(pwa): add manifest, icons and offline precache`

---

### Task 2: Register the worker and recover from stale chunks

**Files:**
- Create: `src/lib/pwa.ts`, `src/utils/staleChunk.utils.ts`, `src/utils/staleChunk.utils.test.ts`
- Modify: `src/main.tsx`, `src/consts/pwa.consts.ts` (add `STALE_CHUNK_RELOAD_KEY = 'pwa:stale-chunk-reloaded'`)

**Interfaces:**
- Consumes: Task 1 plugin (virtual module `virtual:pwa-register`).
- Produces: `registerPwa(): void` in `src/lib/pwa.ts` (calls `registerSW({ immediate: true })`, no
  `onNeedRefresh` handler). `reloadOnceOnStaleChunk(event: Event, storage: Storage, reload: () => void): void`
  in `staleChunk.utils.ts`.

- [ ] **Step 1: Write the failing tests**

```ts
it('reloads and marks the session on the first stale chunk', () => {
  reloadOnceOnStaleChunk(event, sessionStorage, reload);
  expect(reload).toHaveBeenCalledTimes(1);
  expect(event.defaultPrevented).toBe(true);
});
it('reloads at most once per session', () => {
  reloadOnceOnStaleChunk(event1, sessionStorage, reload);
  reloadOnceOnStaleChunk(event2, sessionStorage, reload);
  expect(reload).toHaveBeenCalledTimes(1);
  expect(event2.defaultPrevented).toBe(false); // second failure surfaces to the route error boundary
});
```

(`event` = `new Event('vite:preloadError', { cancelable: true })`; clear `sessionStorage` in `beforeEach`.)

- [ ] **Step 2: Run** — `pnpm vitest run src/utils/staleChunk.utils.test.ts` → FAIL.

- [ ] **Step 3: Implement** `reloadOnceOnStaleChunk` (if the key is absent: set it, `preventDefault`, `reload`)
  and `registerPwa`. In `main.tsx`: `window.addEventListener('vite:preloadError', (event) =>
  reloadOnceOnStaleChunk(event, sessionStorage, () => window.location.reload()))` and call `registerPwa()` after
  `root.render`.

- [ ] **Step 4: Verify** — tests PASS; `pnpm typecheck`; `pnpm build && pnpm preview`, open DevTools →
  Application: a worker is activated, `manifest.webmanifest` parses with no errors.

- [ ] **Step 5: Checkpoint** — no commit yet (repo rule: commit only after Michael has seen the result). Suggested message for the final history: `feat(pwa): register service worker and reload once on stale chunks`

---

### Task 3: Connection message

**Files:**
- Create: `src/hooks/useOnlineStatus.ts` (+ `.test.ts`), `src/components/Pwa/useConnectionMessage.ts`,
  `src/components/Pwa/useConnectionMessage.utils.ts` (+ `.test.ts`), `src/components/Pwa/ConnectionMessage.tsx`
  (+ `.test.tsx`), `src/components/Pwa/index.ts`, `src/types/pwa.types.ts`
- Modify: `src/consts/pwa.consts.ts` (add `CONNECTION_STATUS = { hidden, lost, reconnected } as const`),
  `src/app/RootLayout.tsx`

**Interfaces:**
- Consumes: `PWA_TEXT`, `PWA_TIMING.reconnectedMs`.
- Produces: `useOnlineStatus(): boolean` (`useSyncExternalStore` on `online`/`offline`, server snapshot `true`;
  same shape as `useMediaQuery`). `type ConnectionStatus` in `pwa.types.ts`.
  `nextConnectionStatus(current: ConnectionStatus, online: boolean): ConnectionStatus`.
  `useConnectionMessage(): ConnectionStatus`. `<ConnectionMessage />` exported from `@/components/Pwa`.

- [ ] **Step 1: Write the failing tests**

- `nextConnectionStatus`: `(hidden, false) → lost`; `(lost, true) → reconnected`; `(reconnected, false) → lost`;
  `(hidden, true) → hidden`.
- `useOnlineStatus`: follows dispatched `offline` / `online` window events.
- `ConnectionMessage` (fake timers, spy `navigator.onLine`):
  - `starts in lost when navigator.onLine is false` → text `> signal lost. running from local cache.` on first render.
  - `shows nothing while online from the start`.
  - `announces reconnected, then hides after PWA_TIMING.reconnectedMs`.
  - `a drop during the reconnected fade stays lost` → offline, online, advance half the fade, offline, advance
    past the fade → still shows the lost text.
  - The live region (`role="status"`, `aria-live="polite"`) is always in the DOM; only its text changes.

- [ ] **Step 2: Run** → FAIL.

- [ ] **Step 3: Implement.** The hook derives status from `useOnlineStatus()` via `nextConnectionStatus`
  (state adjusted during render, as `FooterSignOff` does) and owns one timer that resets to `hidden`; the timer
  is cleared whenever status changes. Component: fixed bottom-left, `z-20`, `font-terminal text-matrix`, dark
  translucent panel (no opaque full-width band), slides up with a CSS transition; under
  `usePrefersReducedMotion()` no transition. Render it in `RootLayout` after `<Footer />`.

- [ ] **Step 4: Verify** — tests PASS; `pnpm lint && pnpm typecheck`.

- [ ] **Step 5: Checkpoint** — no commit yet (repo rule: commit only after Michael has seen the result). Suggested message for the final history: `feat(pwa): announce lost and restored connection`

---

### Task 4: Footer badge and Install button

**Files:**
- Create: `src/components/Pwa/useOfflineReady.ts` (+ `.test.ts`), `src/components/Pwa/useInstallPrompt.ts`
  (+ `.test.ts`), `src/components/Pwa/OfflineBadge.tsx` (+ `.test.tsx`)
- Modify: `src/types/pwa.types.ts` (add `BeforeInstallPromptEvent`: `Event` + `prompt(): Promise<void>` +
  `userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>`), `src/components/Pwa/index.ts`,
  `src/components/Footer/Footer.tsx` (bottom row: badge beside `©`)

**Interfaces:**
- Produces: `useOfflineReady(): boolean` (true once `navigator.serviceWorker.ready` resolves; false and no throw
  when `serviceWorker` is absent). `useInstallPrompt(): { canInstall: boolean; install: () => void }`.
  `<OfflineBadge />`.

- [ ] **Step 1: Write the failing tests**

- `useOfflineReady`: false before `ready` resolves, true after; false when `navigator.serviceWorker` is undefined.
- `useInstallPrompt`: `canInstall` false initially; true after a `beforeinstallprompt` event (and that event's
  `preventDefault` was called, which suppresses the browser's own mini-infobar); `install()` calls `prompt()`;
  `hides after the prompt is used` (both `accepted` and `dismissed`); `hides on appinstalled`.
- `OfflineBadge`: renders nothing when not ready; shows `● cached · works offline` when ready; the `●` is
  `aria-hidden`; `Install` is a `Button` (keyboard reachable, focus ring) only when `canInstall`; clicking it
  calls `install` on `click`.

- [ ] **Step 2: Run** → FAIL.

- [ ] **Step 3: Implement.** `useOfflineReady` with `useEffect` + cancelled flag. `useInstallPrompt` keeps the
  event in a ref and `canInstall` in state; listeners added/removed in one effect. Badge: small
  `font-terminal text-matrix` text, Install as `Button variant="ghost"` sized to the row (custom hover background
  needs its `dark:hover:` twin). Footer bottom row: wrap `©` and the badge in one flex group so the row keeps
  its phone `flex-col-reverse` order. Badge appearing must not shift layout: reserve its line height.

- [ ] **Step 4: Verify** — tests PASS; existing `Footer.test.tsx` still passes; `pnpm lint && pnpm typecheck`.

- [ ] **Step 5: Checkpoint** — no commit yet (repo rule: commit only after Michael has seen the result). Suggested message for the final history: `feat(pwa): show offline badge and install button in footer`

---

### Task 5: Offline note on demo videos

**Files:**
- Modify: `src/features/projects/page/HeroVideo.tsx`
- Test: `src/features/projects/page/HeroVideo.test.tsx` (create if absent)

**Interfaces:**
- Consumes: `useOnlineStatus()`, `PWA_TEXT.videoOffline`.

- [ ] **Step 1: Write the failing tests**

- `shows the note when the video fails offline` → `navigator.onLine` false, fire `error` on the `<video>` →
  `> video needs a connection.` visible, in a polite live region.
- `shows no note when the video fails online`.
- `clears the note once back online and the video loads` → fire `online`, then `loadeddata` → note gone.

- [ ] **Step 2: Run** → FAIL.

- [ ] **Step 3: Implement.** `failed` state set on `onError`, cleared on `onLoadedData`; show the note when
  `failed && !online`, overlaid on the poster inside the same frame (no layout change). When back online, call
  `load()` on the video via a ref so it retries.

- [ ] **Step 4: Verify** — tests PASS.

- [ ] **Step 5: Checkpoint** — no commit yet (repo rule: commit only after Michael has seen the result). Suggested message for the final history: `feat(pwa): explain offline demo videos`

---

### Task 6: End-to-end, phones, README

**Files:**
- Create: `e2e/offline.spec.ts`
- Modify: `README.md`, possibly `.claude/rules/*.md` (via `pr-ready`)

- [ ] **Step 1: Write `e2e/offline.spec.ts`** (desktop project; skip on `mobile` if `setOffline` + worker is flaky
  there, with a comment)

- `works offline after one visit`: goto `/`, `await page.evaluate(() => navigator.serviceWorker.ready)`, badge
  text visible in `contentinfo`; `context.setOffline(true)`; reload → home heading visible and
  `> signal lost. running from local cache.` visible; goto `/projects/trello-clone` → project heading visible and
  `> video needs a connection.` visible; goto `/projects/lazy-apply` → heading visible.
- `announces reconnection`: after the above, `setOffline(false)` → `> reconnected.` visible, then hidden.
- `precache has no video`: `request.get('/sw.js')` body does not contain `.mp4`, does contain `index.html`.
- `no install popup on load`: no dialog/banner appears on first visit (Chromium headless never fires
  `beforeinstallprompt`, so the Install button is absent too).

- [ ] **Step 2: Run** — `pnpm build && pnpm test:e2e` → all pass, including the axe scan in `a11y.spec.ts`.

- [ ] **Step 3: Lighthouse** — `pnpm build && pnpm dlx @lhci/cli autorun` (or the CI command) → scores unchanged.

- [ ] **Step 4: Phones** — run the `mobile-check` skill; look at every footer screenshot (badge row fits, no
  overflow on the five phones).

- [ ] **Step 5: README** — new feature: add a row to "What's inside" (or a line under Footer) for offline +
  install, the stack table gains `vite-plugin-pwa`, and one short paragraph on the update flow (new version
  after all tabs close; videos need a connection). No new screenshot unless the footer looks different at a glance.

- [ ] **Step 6: Show Michael** — preview build: badge in the footer, DevTools offline toggle showing the message,
  a project page with the video note. Wait for approval.

- [ ] **Step 7: `pr-ready` skill, then commit, push, open PR** — `feat: make the portfolio installable and work offline`;
  PR body names the two new dev deps and why (`vite-plugin-pwa`: manifest + generated worker;
  `workbox-window`: its registration runtime).
