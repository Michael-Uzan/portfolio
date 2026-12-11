# SEO and share-card metadata (short design)

## Intent

Sharing the site on WhatsApp shows a blurry green image and the text "From mechanical engineering at Intel…".
The share card and the head tags should present Michael as an AI engineer, look good, and be correct for search.

## Goals

- A real share image: portrait, name, "Full-Stack & Agentic AI Engineer", Matrix look, 1200×630, face safe from WhatsApp's crop.
- New copy with no "mechanical engineering", no domain list, and "6+ years" (a lower bound, so it never goes stale).
- Complete, correct head tags for Google, WhatsApp, Facebook/LinkedIn/Slack, X.

## Non-goals

- Per-project share cards (needs per-route HTML at build). Possible follow-up.
- Changing the "Mechanical Project Engineer" role in `journey.ts` or the "6 years" line in `about.ts`.

## Approaches

1. **Static `index.html` tags only** (picked): one card for every URL. Simple, no build step.
2. Per-route HTML written at build: own card per project. More work; deferred.
3. Server-side render: overkill for a static site.

## Design

- **Title:** unchanged, `Michael Uzan · Full-Stack & Agentic AI Engineer` (~51 chars), also for `og:title` / `twitter:title`.
- **`description`** (Google, ~140): `6+ years building production software, multi-agent orchestration and LLM-powered automation. Explore my projects, my career path and how to reach me.` No name or role: the title above it already shows them.
- **`og:description` / `twitter:description`** (~90): `6+ years of production software, multi-agent systems and LLM-powered automation. Explore my projects.` ("6+" is the lower bound, so it never goes false.)
- **Image:** new `public/og-image-v2.jpg` (new name so WhatsApp's cache refreshes), under ~150 KB. Old file removed.
- **Added tags:** `og:site_name`, `og:locale`, `og:image:alt`, `og:image:type`, `twitter:title`, `twitter:description`, `twitter:image`, `twitter:image:alt`, `author`, `robots`, JSON-LD `Person` (name, jobTitle, url, sameAs from `SOCIAL_LINKS`).
- **Favicons** (added later, user picked the mixed option): tab icon is "MU" in Bebas Neue, drawn as outline paths in `favicon.svg` (no font or text: an embedded font decodes late and Chrome drew a black square) plus `favicon.ico` (16/32/48); the iPhone home-screen icon `apple-touch-icon.png` (180px, full-bleed) is the white Lucide rabbit. Linked in `index.html`, covered by `favicon.test.ts`.
- **`sitemap.xml`:** add the project pages and `lastmod`.
- Keep the head tags in sync with `profile.ts` through a test that reads `index.html` and checks the title and description lengths and that the image exists.

## Builder's calls

- How the image is made (script or Playwright screenshot of an HTML card) and its exact layout.
- Final wording may be trimmed to stay within the length limits above.
- Verify after deploy with the WhatsApp/Facebook debugger; WhatsApp may cache the old card for a while.
