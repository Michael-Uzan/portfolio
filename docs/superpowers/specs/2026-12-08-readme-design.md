# README rewrite — design

## Why
Friendly first look for visitors and recruiters, and a code map for developers. Short at the top, deep parts
folded. Describes `main` only (choose-pill comes later, in its own PR).

## Approaches
- **A. One README, deep parts in `<details>`** — picked: everything in one file as asked, still one screen at the top.
- B. Short README + `docs/ARCHITECTURE.md` — splits what the user wants in one place; second file goes stale.
- C. Diagrams as SVG/PNG — styled, but re-export on every change; Mermaid is rendered by GitHub. Picked Mermaid.

## Design
- Branch `docs/readme` (worktree). Files: `README.md`, `docs/readme/*.png`.
- Top: title + one line + live link (if in repo) → 4 screenshots inline (relative paths, `<img width>`):
  desktop home, desktop Neo (bullet time), mobile Journey rabbit, mobile Stack Invaders → "What's inside"
  section table → stack table → quick start (Node/pnpm, commands table).
- Deep parts, each heading + short diagram/table, details in `<details>`:
  - Architecture: Mermaid of `RootLayout → HomePage → sections`, `SectionShell`, `RabbitSeam`, rain canvas; z-index table.
  - Data flow: content `.ts` → zod schema (checked in Vitest) → features; config/consts in; GSAP ScrollTrigger drives motion.
  - Folders: tree + file-suffix table.
  - Data structures: `JourneyStation`, `StackItem`, `RainColumn` / `RainState`.
  - Matrix rain: frame-loop Mermaid; depth layers; short vs whole-page columns; rain rabbits; reduced motion / pause.
- Screenshots via a throwaway Playwright script against `pnpm build && pnpm preview` (scratchpad, not committed).

## Non-goals
Choose-pill, contributing guide, external badges.

## Calls left to the builder
Exact screenshot scroll positions and moment (after animations settle); diagram detail level.
