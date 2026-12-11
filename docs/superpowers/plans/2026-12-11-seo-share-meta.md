# SEO and share-card metadata Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the broken WhatsApp/Google share metadata with correct head tags, new copy and a real share image.

**Architecture:** `index.html` stays static (crawlers do not run JS). The copy lives once in `src/consts/seo.consts.ts`; a test reads `index.html` and fails if the tags drift from it, from `profile.ts`, `links.consts.ts` or the project slugs. The share image is a one-off render of an HTML card with Playwright; no script is committed.

**Tech Stack:** Vite, Vitest (`node:fs` to read `index.html`), Playwright (already installed) for the image.

**Spec:** `docs/superpowers/specs/2026-12-11-seo-share-meta-design.md`

## Global Constraints

- Branch `docs/seo-share-meta` (already cut from `origin/main`). Never commit to `main`.
- **Do not commit or push until the user has seen the share image and the diff and approved** (workflow rule 5). The last task is the only commit.
- Title unchanged: `Michael Uzan · Full-Stack & Agentic AI Engineer` (`${profile.name} · ${profile.headline}`), also `og:title` and `twitter:title`.
- Google description, exactly: `6+ years building production software, multi-agent orchestration and LLM-powered automation. Explore my projects, my career path and how to reach me.` No name or role in it. Max 160 chars.
- Social description (`og:description`, `twitter:description`), exactly: `6+ years of production software, multi-agent systems and LLM-powered automation. Explore my projects.` Max 110 chars.
- No "mechanical" anywhere in `index.html`. No domain list (fintech, e-commerce, XR).
- New image is `public/og-image-v2.jpg`, 1200×630, under 150 KB; the old `public/og-image.jpg` is deleted.
- Do not touch `journey.ts` or `about.ts`.
- Project rules: `.utils.ts` holds functions only; consts in `.consts.ts`; no single-letter names; always braces; files ≤ 200 lines (tests ≤ 300).

## Review Focus

- A project page URL shared on WhatsApp shows the home card (accepted, deferred); nothing to test.
- `index.html` copy drifts from `seo.consts.ts` later: the Task 1 test fails.
- JSON-LD has a syntax error and Google ignores it silently: the Task 1 test `JSON.parse`s it.
- A new project is added and the sitemap goes stale: the Task 3 test compares against the project slugs.
- Image grows past the size budget (slow WhatsApp fetch, may be dropped): the Task 2 test checks size.

---

### Task 1: SEO copy and head tags

**Files:**

- Create: `src/consts/seo.consts.ts`
- Create: `src/consts/seo.test.ts`
- Modify: `index.html`

**Interfaces:**

- Produces: `SEO` in `src/consts/seo.consts.ts`, an `as const` object with keys `description` (Google text), `shareDescription` (social text), `imagePath` (`'/og-image-v2.jpg'`), `imageAlt` (`'Michael Uzan, Full-Stack & Agentic AI Engineer'`), `locale` (`'en_US'`).
- Consumes: `profile` (`@/content/profile`), `SITE_URL`, `SOCIAL_LINKS` (`@/consts/links.consts`).

- [ ] **Step 1: Write the failing test** in `src/consts/seo.test.ts`. A local helper reads `index.html` with `readFileSync(resolve(process.cwd(), 'index.html'), 'utf8')`, parses it with `new DOMParser().parseFromString(html, 'text/html')` and gets a tag by `meta[name="…"]` / `meta[property="…"]`. Tests:
  - `title is name · headline`: `document.title` equals `` `${profile.name} · ${profile.headline}` ``.
  - `description matches SEO.description and is ≤ 160 chars`.
  - `og and twitter descriptions match SEO.shareDescription and are ≤ 110 chars`.
  - `og:title and twitter:title equal the title`.
  - `og:image and twitter:image equal SITE_URL without trailing slash + SEO.imagePath`; `og:image:width` is `1200`, `og:image:height` is `630`, `og:image:type` is `image/jpeg`, `og:image:alt` and `twitter:image:alt` equal `SEO.imageAlt`.
  - `og:url` and `link[rel=canonical]` equal `SITE_URL`; `og:site_name` is `profile.name`; `og:locale` is `SEO.locale`; `twitter:card` is `summary_large_image`; `author` is `profile.name`; `robots` is `index, follow`.
  - `no mechanical in the page head`: `html.toLowerCase()` does not contain `mechanical`.
  - `json-ld is valid Person`: parse `script[type="application/ld+json"]`; `@type` is `Person`, `name` is `profile.name`, `jobTitle` is `profile.headline`, `url` is `SITE_URL`, `sameAs` equals `SOCIAL_LINKS.map((link) => link.href)`.
  - `no old description`: html does not contain `Intel`.

- [ ] **Step 2: Run** `pnpm vitest run src/consts/seo.test.ts`. Expected: FAIL (module `seo.consts` missing).

- [ ] **Step 3: Create `SEO`** in `src/consts/seo.consts.ts` with the exact texts from Global Constraints.

- [ ] **Step 4: Rewrite the `<head>` of `index.html`** to satisfy the test: add `<title>`, `description`, `author`, `robots`, `canonical`, the Open Graph set (`type`, `url`, `site_name`, `locale`, `title`, `description`, `image`, `image:type`, `image:width`, `image:height`, `image:alt`), the Twitter set (`card`, `title`, `description`, `image`, `image:alt`) and a `<script type="application/ld+json">` `Person`. Keep `charset`, `viewport`, `icon`, `theme-color`, `class="dark"` and the `#root` / module script untouched. `og:image` already points to the new `-v2` path; the file arrives in Task 2.

- [ ] **Step 5: Run** `pnpm vitest run src/consts/seo.test.ts`. Expected: PASS.

### Task 2: Share image

**Files:**

- Create: `public/og-image-v2.jpg`
- Delete: `public/og-image.jpg`
- Create: `src/consts/ogImage.test.ts`

**Interfaces:**

- Consumes: `SEO.imagePath` from Task 1.

- [ ] **Step 1: Write the failing test** in `src/consts/ogImage.test.ts`: `share image exists and is under 150 KB` (`statSync(resolve(process.cwd(), 'public', 'og-image-v2.jpg')).size` is `> 10_000` and `< 150_000`; the lower bound catches another blank frame) and `old image is removed` (`existsSync` of `public/og-image.jpg` is false). Use a named const-free style: keep the numbers in the assertions only.

- [ ] **Step 2: Run** `pnpm vitest run src/consts/ogImage.test.ts`. Expected: FAIL.

- [ ] **Step 3: Render the card.** Write a throwaway HTML card in the scratchpad dir (not in the repo): 1200×630, black background with faint green code rain look (site rain green), your portrait from `src/assets/profile/portrait-448.webp` on the right with its face inside the central safe area (WhatsApp may crop the sides on small previews), left column: `Michael Uzan` large in Bebas Neue (`src/assets/fonts`), `Full-Stack & Agentic AI Engineer` below it, and `michael-uzan-dev.vercel.app` small at the bottom. Screenshot it with Playwright (`page.screenshot({ type: 'jpeg', quality: 85 })`, viewport 1200×630, wait for fonts and image) into `public/og-image-v2.jpg`. If over 150 KB, lower the quality. Delete `public/og-image.jpg` with `git rm`.

- [ ] **Step 4: Look at the image** (Read tool) and check: face fully visible, text legible, nothing cut at the edges, not blurry. Iterate until good.

- [ ] **Step 5: Run** `pnpm vitest run src/consts/ogImage.test.ts`. Expected: PASS.

### Task 3: Sitemap

**Files:**

- Modify: `public/sitemap.xml`
- Create: `src/consts/sitemap.test.ts`

**Interfaces:**

- Consumes: the projects list from `@/content/projects/projects` (check its export name; use each project's `slug`), `SITE_URL`.

- [ ] **Step 1: Write the failing test** in `src/consts/sitemap.test.ts`: `sitemap lists home and every project page`: read `public/sitemap.xml`, collect every `<loc>` with `matchAll(/<loc>(.*?)<\/loc>/g)`, expect it to equal `[SITE_URL, ...projects.map((project) => `${SITE_URL}projects/${project.slug}`)]`. Second test: `every url has a lastmod` (count of `<lastmod>` equals count of `<loc>`).

- [ ] **Step 2: Run** `pnpm vitest run src/consts/sitemap.test.ts`. Expected: FAIL.

- [ ] **Step 3: Rewrite `public/sitemap.xml`** with the home URL and the 8 project URLs, each with `<lastmod>2026-12-11</lastmod>`. Check the route path in `src/routes/routes.consts.ts` and use that exact path shape.

- [ ] **Step 4: Run** `pnpm vitest run src/consts/sitemap.test.ts`. Expected: PASS.

### Task 4: Verify, show, commit

- [ ] **Step 1: Run** `pnpm lint && pnpm typecheck && pnpm test && pnpm knip`. Expected: all pass, zero warnings.
- [ ] **Step 2: Run** `pnpm build`, then `pnpm preview` in the background and `curl -s http://localhost:4173/ | head -60`. Expected: the new title, descriptions and image tags are in the served HTML; `curl -sI http://localhost:4173/og-image-v2.jpg` returns `200` with `content-type: image/jpeg`. Stop the preview you started.
- [ ] **Step 3: Run** `pnpm test:e2e` (build is fresh from Step 2). Expected: pass, including axe.
- [ ] **Step 4: Show the user** the share image and the head diff. Stop and wait for approval.
- [ ] **Step 5: README / `.claude` check** per workflow rule 6 (README: small update, check for a mention of the og image or metadata; `.claude`: no rule needed unless this PR exposed a real mistake).
- [ ] **Step 6: After approval:** commit with `feat: new share card and correct SEO head tags` (spec, plan, code and image together), push `docs/seo-share-meta`, open the PR per the workflow template (`gh pr create --base main …`). Do not merge.
- [ ] **Step 7: After the user merges and Vercel deploys,** tell them to re-scrape the link (Facebook Sharing Debugger) and test WhatsApp with the URL plus `?v=2` if the old card is cached.
