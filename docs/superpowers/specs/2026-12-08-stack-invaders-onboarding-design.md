# Stack Invaders: show visitors how to play

## Context

Visitors tap the start screen once, nothing happens, and they don't know to tap again. The arena also stays
empty for a few seconds after that tap, because bugs spawn above it (`firstRowYPct: -6`) and fall slowly.

## What the visitor sees

1. **Start screen:** three bugs already on screen near the top (still), faint green cone from the ship, the Neo
   finger and ring inside the cone, "Wake up, visitor… / The bugs have you. Tap to shoot."
2. **Tap 1:** the ship fires at that spot and bugs start falling at once. Cone and finger stay, label "tap to shoot".
3. **Tap 2:** fires, cone and finger disappear.

Nothing blocks or delays: the hint ignores pointer events and has no timers. It does not come back after a
restart. "Click" replaces "tap" with a mouse (`POINTER_VERB`).

## Approaches

- **Hint layer driven by one "has fired" flag (chosen):** no new game state.
- New engine status between ready and playing: only needed if bugs waited for the first shot. They don't.
- First tap also fires: added after trying the build; the second hint stays.

## Changes (paths under `src/`)

- **Shared finger:** move ring + `Pointer` icon out of `features/bulletTime/bullets/TapHint.tsx` into
  `components/TapPointer.tsx`; icon size goes to `config/tapHint.config.ts`. Bullet Time looks the same
  (keeps its own delay, fade and label). CSS `tap-hint-*` in `index.css` is reused as is.
- **New `features/stackInvaders/arena/ShootHint.tsx`:** cone (SVG polygon, `preserveAspectRatio="none"`),
  `TapPointer`, label. `aria-hidden`, `pointer-events-none`. Sibling of the arena in
  `StackInvadersSection.tsx` (not inside the Button, whose svg rule would resize the icon).
  Shown when `ready`, or `playing && !hasFired`; hidden when paused, won or failed.
- **Cone shape:** apex at `STACK_INVADERS.ship` (50%, 88%), edges meeting the side walls at about 55%
  height, matching your red lines. Points derived in `config/stackInvaders.config.ts`. It is a guide only:
  taps anywhere in the arena still fire.
- **`hasFired`:** add to `GameUi` / `initialUi` (`loop/ui.utils.ts`, `useStackInvaders.types.ts`); set in
  `fire` (`loop/useStackInvaders.ts`), carried over in `restart`.
- **Bugs on screen from the start:** three open near the top (`openingBugs`, `openingRowYPct`), the rest
  queue just above the arena; `StackBug.tsx` takes its initial `left`/`top` from the bug's `x`/`y`.
- **Start screen:** `overlay/StartOverlay.tsx` copy says "to shoot" instead of "anywhere to fire"; lighter
  veil on `ready` so bugs and cone read (pause veil unchanged). Hint labels in `overlay/overlay.consts.ts`.

## Order of work

1. Branch `feat/stack-invaders-onboarding` from `origin/main`.
2. Save this design to `docs/superpowers/specs/2026-12-08-stack-invaders-onboarding-design.md`.
3. Failing tests first:
   - `StackInvadersSection.test.tsx`: hint on ready and after start, gone after a shot, stays gone on restart.
   - `engine/spawn.utils.test.ts`: three bugs open on screen, near the top.
   - `overlay/GameOverlay.test.tsx`: new copy.
4. Implement.

## Verify

- `pnpm lint && pnpm typecheck && pnpm test`
- `pnpm build && pnpm test:e2e` (axe stays clean)
- `mobile-check` skill: look at all five phones' start and playing screenshots; finger, text and bugs must
  not overlap.
- Show you the result on the dev server. No commit or push until you approve.
