# About Section Implementation Plan

> **For agentic workers:** executed inline in the session that wrote it. Steps use checkbox syntax.

**Goal:** A read-only, matrix-styled About section after Home, and the order Home → About → Journey → Stack Invaders → Bullet Time.

**Architecture:** Neo's decode canvas becomes a shared `RainDecode`; Journey's text effects become shared. `features/about/` composes them inside `SectionShell`.

**Tech Stack:** React 19, TypeScript, Tailwind 4, GSAP, zod, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-08-about-section-design.md`

## Global Constraints

- No buttons, links, hover or click behaviour in About.
- Animations play once on arrival, then settle; reduced motion shows the final state.
- Screen readers always get the final text.
- Code rules in `.claude/rules/`; no commits until the result has been seen.

## Review Focus

- Phone where About is taller than the screen: lower cards must not blur or black out while being read (own `ABOUT_FADE`, anchored to the section bottom).
- Scrambled glyphs are a different width: lines must not reflow while decoding.
- Jumping straight to About (rabbit button, footer link) leaves the curtain fully open.
- Reduced motion: no curtain, nothing hidden.
- Fallback font: no horizontal overflow.

## Tasks

- [ ] **1. Shared decode.** `components/RainDecode/` (`RainDecode`, `useRainDecode`, `rainDecode.utils` + test), `config/rainDecode.config.ts`. Interface: `<RainDecode start end className />`. Neo passes `NEO_DECODE_SCROLL`. Check: `pnpm test`.
- [ ] **2. Shared text effects.** `components/TextEffects/` (`DecodeText`, `TypedText`, hooks), `utils/decode.utils.ts`, `config/textEffects.config.ts` (`DECODE`, `TYPING`). Check: `pnpm test`.
- [ ] **3. Content.** Failing tests first: `content/about.test.ts`, `features/about/about.utils.test.ts` (`splitHighlights(text)`, `percentValue(text)`). Then `content/about.ts` (`**word**` marks a highlight), `about.schemas.ts`, `types/about.types.ts`.
- [ ] **4. Section.** Failing `features/about/AboutSection.test.tsx` first (heading, three cards, hint, zero buttons and links). Then the components, `about.css`, `config/about.config.ts`, shell entry, section ids and heading.
- [ ] **5. Order.** `HomePage`, `HomeScrollCue`, footer nav, "6 years" in `content/bulletTime.ts`, e2e specs, `CLAUDE.md`.
- [ ] **6. Verify.** `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e`, `mobile-check`, look in the browser, show the result.
