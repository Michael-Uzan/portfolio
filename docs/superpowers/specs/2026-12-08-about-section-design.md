# Design: read-only About section + new section order

## Context
Visitors hit Bullet Time right after Home and do not understand what to do. Goal: easy reading first
(who I am, my experience), games last.

**New order:** Home → About (new) → *land seam* → Journey → *fall seam* → Stack Invaders → *fall seam* → Bullet Time → footer

**Not in scope:** making Stack Invaders or Bullet Time easier to understand.
**Failure would be:** About text that is hard to read, hidden, or needs a click to be read.

## About section
Layout (chosen): headline + intro + 3 cards + "off screen" line. Cards stack on phones.
No buttons, links or gestures. Rain uncovers it on scroll.

- Eyebrow `// decrypting profile`, title `WHO AM I?`
- Intro: "I'm a **Full-Stack & Agentic AI Engineer** with **6 years** of building production software. I build **multi-agent systems**, with **React + TypeScript** frontends and **Node.js** backends around them."
- Story: "I started as a developer building **React games**, then full-stack platforms for e-commerce and AI. Then I took the red pill and became an **AI engineer**: **agents**, **orchestrators**, and workflows that ship code."
- No mention of mechanical engineering in About. Journey keeps its stations as they are.
- `content/bulletTime.ts` says "7 years many stacks": change to 6 so the site agrees with itself.
- Bottom of the section: the same "follow" rabbit button as Home (`components/RabbitCue`), scrolling to Journey.
- All text is a first draft: build with it, polish it after seeing the page. It lives in `content/about.ts`, so edits are one file.
- **AI agents:** "Claude-based trading agents. Workflows that cut bug investigation by 60% and turn product specs into pull requests."
- **Frontend:** "3D showrooms for LEGO and Tilebar. Design systems, microfrontends, pixel-perfect UI."
- **Backend:** "GraphQL APIs and microservices behind an AI image platform. Full-stack features with Python and MongoDB."
- **Off screen:** "music production, cooking, swimming, meditation, espresso. Hebrew and English."

## Matrix vibe and motion
Strong matrix look, lots of CSS and animation, with one rule: **play on arrival, then settle**, so the text stays easy to read.

| Where | Motion |
| --- | --- |
| Whole section | rain decode uncovers it on scroll |
| Title | glyphs scramble, then lock into letters |
| Bold words in the intro | flash green glyphs, then settle with a soft glow |
| Cards | enter one after another, green border draws itself, one scanline sweeps down |
| "60%" | counts up from 0 |
| "Off screen" line | types out with the terminal cursor |
| Rabbit hint | arrow bounces gently |

- GSAP through `useGSAP`; plain CSS keyframes for scanlines and glow.
- Scrambling reuses `features/journey/decode/decode.utils.ts` (moved to `src/utils/`, since it gets a second user).
- Screen readers always get the final text; reduced motion shows the final state, still.
- Only the rabbit button reacts to click. Animations are slow enough to watch, start after the curtain clears, and replay after leaving the section.

## Photos
None for now. The look comes from rain, decode and card animation. A photo can be added after seeing the result.

## Rain effect: approaches
1. **Shared `RainDecode` component used by Neo and About (my pick):** same look, one copy of the code.
2. Copy the Neo canvas into About: faster, but two copies to tune and fix.
3. CSS mask reveal without canvas: lighter, but does not look like Neo.

## Build
**Shared decode**
- Move `features/bulletTime/decode/` to `components/RainDecode/`; `NEO_DECODE` becomes `RAIN_DECODE` in `config/rainDecode.config.ts`, types move out of `types/bulletTime.types.ts`.
- Scroll start/end and layer class are passed in. Neo keeps today's values and `-z-20`.
- `bulletsStart` / `bulletsEnd` stay in `config/bulletTime.config.ts` (used by `useBulletReveal`).
- About puts the curtain **over** the text (`z-10`, under the section veil `z-20`). Its scroll range must clear words before they reach mid-screen, including on phones where the section is taller than the screen.
- Reduced motion: no curtain. The canvas stays `aria-hidden` and `pointer-events-none`; the text is real DOM.

**About section** (`features/about/`)
- Uses `SectionShell` + new `SECTION_SHELLS.about` entry (shell heading, `SCROLL_FADE`).
- Text in `content/about.ts` with `content/about.schemas.ts`, checked in `content/content.test.ts`.
- `SECTION_IDS.about` and `SECTION_HEADINGS.about` in `consts/sections.consts.ts`.

**Order**
- `pages/HomePage.tsx`: order above.
- `features/home/scroll/HomeScrollCue.tsx`: scroll to About.
- `components/Footer/footer.consts.ts`: Home, About me (→ About), My journey, Stack invaders, Bullet time.
- Tests that assume the old order: `e2e/home.spec.ts`, `e2e/stackInvaders.spec.ts` (neighbour check), `e2e/rabbitHole.spec.ts` (two fall seams now; no seam between Home and About).
- Add About to `e2e/mobile-fit.spec.ts`.
- `CLAUDE.md`: update the page description and feature list.

## Left to the builder
Card styling (matrix green glass, like the footer), spacing, eyebrow rabbit, scroll tuning numbers.

## Verification
- Failing tests first for content schema and decode utils.
- `pnpm lint && pnpm typecheck && pnpm test`, then `pnpm build && pnpm test:e2e`.
- `mobile-check` skill: look at all five phones.
- Check in the browser: Neo decode unchanged, Journey rabbit hand-off, Journey exit into the next seam.
- Show you the result before any commit.

## After approval
Branch `feat/about-section` from `origin/main`, save this design to
`docs/superpowers/specs/2026-12-08-about-section-design.md`, then write the implementation plan
(`superpowers:writing-plans`).
