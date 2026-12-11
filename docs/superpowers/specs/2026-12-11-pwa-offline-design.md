# PWA: installable and offline (design)

## Intent

Make the portfolio work offline and installable, and let visitors notice it without it getting in the way.
It is a small craft feature that a curious visitor or an interviewer can discover ("this portfolio works
offline"). It is not a push to install. Who it is mainly for is still open, so it stays quiet but findable.

## Goals

- After one online visit, every page works with no connection: home, every `/projects/:slug`, both games, the rain.
- The footer shows that the site works offline, plus an Install button where the browser offers it.
- Visitors hear about lost and restored connections in the site's terminal voice.
- A new deploy reaches visitors by itself. Nobody gets stuck on an old version.

## Non-goals

- Push notifications, background sync, an offline contact form queue.
- Cloudinary, S3 or any other video host. Vercel's CDN already serves and caches `/assets`.
- Re-encoding the demo videos. They are already ~450 kbps; going smaller blurs the UI text they show.
- Per-project share cards (tracked by the SEO spec as a follow-up).

## Anti-goals (a failure even if it works)

- An install popup or banner on load. It is pushy, and a recruiter would see it first.
- Visitors served an outdated site after a deploy, or a "refresh to update" prompt.
- Extra video downloads, or a slower video start, for online visitors.
- Anything that adds layout shift or hurts the Lighthouse scores CI already checks.

## Constraints

- Static Vite build on Vercel. `vercel.json` rewrites every path except `/assets/` to `index.html`, and gives
  `/assets/*` a year-long immutable cache.
- Build is ~8.4 MB. ~5 MB of it is two demo videos (`src/assets/projects/{trello-clone,duck-shop}/demo.mp4`,
  ~2.5 MB each, played by `features/projects/page/HeroVideo.tsx` with a `poster`).
- `index.html` links `/favicon.ico` and `/apple-touch-icon.png`, missing on `main` (404s). PR #69
  (`docs/seo-share-meta`, open) adds both and edits the same `index.html` head.
- Project rules apply: no magic strings or numbers (state values as `as const`, tuning in `src/config/`),
  `aria-live` for announced changes, axe clean, ≤200-line files, mobile check on five phones.

## Approaches

1. **`vite-plugin-pwa`.** Picked by Michael. The plugin writes the web manifest and the list of built files
   to cache on every build. Standard for Vite, maintained, one dev dependency.
   - Mode (Claude's call, after videos were dropped from the cache): **`generateSW`** (the plugin writes the
     worker). `injectManifest` (our own worker file) was only needed to cache whole videos; with no video
     caching, generated config covers precache, navigation fallback and update behaviour with less code.
2. A hand-written service worker. No dependency, but we would maintain the build's file list and the update
   flow ourselves, which is where stale-site bugs come from. Rejected.

## Design (decided with Michael)

### Caching

- **Precache (first visit):** everything in the build except `.mp4`: HTML, JS chunks (including the lazy
  pages and the footer quote), CSS, fonts (Inter woff2), images, the manifest and icons. About 3 MB.
- **Videos: never cached (decided with Michael).** Demo videos autoplay on their project pages, so any
  caching would cost every visitor extra data or a slower start, to serve the rare offline replay. The
  worker does not touch `.mp4` requests; they stream from the network as today. Offline, the video shows its
  poster with a short line in the terminal voice (wording below), detected from the video's load error
  while `navigator.onLine` is false.
- **Navigation:** any page navigation offline returns the precached `index.html`, so `/projects/:slug`
  works offline too.

### Updates

- **No `skipWaiting` (Claude's call).** In `vite-plugin-pwa` terms: not `registerType: 'autoUpdate'` (that
  skips waiting); register with the waiting behaviour and never show an update prompt. A new worker installs in the background and takes over once every tab
  of the site is closed; the next visit gets the new version. No prompt, no reload mid-visit. Reason: the
  site lazy-loads pages, games and the footer quote. If a new worker took over an open tab and cleaned the old
  precache, that tab would ask for old hashed chunks that are gone from the cache and 404 on Vercel (old
  `/assets/*` are not kept). Waiting keeps an open tab whole, online or offline.
- **`clientsClaim: true` (added after Michael found the first-visit tab failing offline).** Without it the
  tab that installed the worker is not controlled by it until a reload, so lazy chunks and photos fail if
  the connection drops right after the badge appears. It is safe here: a first install has no older version,
  and an update still waits (no `skipWaiting`), so claiming never swaps a worker under an open tab.
- Old precache entries are cleaned up when the new worker activates (`cleanupOutdatedCaches`).
- Safety net: on Vite's `vite:preloadError` (a chunk still fails to load), reload the page once. This is the
  one allowed reload, since the alternative is a broken section.
- `vercel.json`: `/sw.js` (and the manifest) get `Cache-Control: no-cache` so browsers always check for a new worker.

### Visible parts

- **Footer badge:** in the footer's bottom row (next to © / sign-off), `● cached · works offline` once the
  service worker has finished precaching. Before that (or if unsupported) nothing shows: no false claims.
- **Install button:** next to the badge, shown **only when the browser fires `beforeinstallprompt`** (Chrome,
  Edge, Android). That hides it on iPhone, desktop Safari, Firefox, and once the site is installed. No iOS hint.
- **Connection messages:** a small terminal-style message slides in when the connection drops:
  `> signal lost. running from local cache.` and when it returns: `> reconnected.` (the second one fades
  after a few seconds). Announced with `aria-live="polite"`. Shown on iPhone too.
- **Installed app:** manifest `display: standalone`, black background and theme (`#0a0a0a`, matches the
  existing `theme-color`), `name` "Michael Uzan · AI Engineer" (install dialog, splash
  screen, app switcher; decided with Michael) and `short_name` "Michael Uzan" (under the home-screen icon,
  where ~12 chars fit before cutting off), manifest icons 192, 512 and maskable 512 made from the existing green `favicon.svg`.

### Copy

All visible strings live in a `.consts.ts` (badge, install label, signal lost, reconnected, video offline
note). Starting wording as above; the video note: `> video needs a connection.`

## Sequencing (Claude's call)

Wait for PR #69 to merge, then cut `feat/pwa-offline` from `origin/main`. That PR already adds
`favicon.ico` and `apple-touch-icon.png`; this work reuses them and adds only the manifest icons
(192, 512, maskable 512), avoiding head-tag conflicts in `index.html`.

## Left to the builder

- Exact placement/styling of the badge, Install button and connection message (within the footer glass and
  terminal look; must pass the mobile check and stay below `z-30` near seams).
- Message duration and slide animation (respect `usePrefersReducedMotion()`: no slide, just show).
- How "precache finished" reaches the badge (e.g. `workbox-window` / the plugin's register hooks).
- Icon generation method (script or one-off), as long as outputs are committed and small.
- Tests: unit for the online/offline and install-availability hooks and consts; e2e with Playwright
  `context.setOffline(true)` after a first visit (home and a project page load, message appears, badge shows,
  video page shows the offline note), plus a check that no `.mp4` is in the precache manifest. Service worker is off in `pnpm dev`.
- README: new feature, so a row/line in "What's inside" or the stack table and a note on the update flow.
