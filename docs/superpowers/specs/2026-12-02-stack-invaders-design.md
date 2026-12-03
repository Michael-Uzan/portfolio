# Stack Invaders section

A small shooter between the bullet-time section and the Journey. Bugs labeled with my stack drift down toward a hovercraft. Click to fire red lasers. Every dead bug drops its tech into a terminal list at the bottom. Kill them all and you see my whole stack, grouped.

Title "EXTERMINATE THE STACK BUGS", kicker "// stack invaders".

## What it does

- Start overlay: "Wake up, visitor…" + "The bugs have you. Click anywhere to fire." (phones and other touch devices: "Tap anywhere to fire.") The game starts on the first click, never on its own.
- 29 bugs, one per tech, in 5 waves across 6 lanes. Each wave is a bit faster. Each bug has 1–4 HP (random).
- Click (or tap) fires a red laser from the ship toward the point. Lasers are much faster than bugs.
- Hit: the bug flashes white, glitches for 200 ms and loses an HP pip.
- Kill: the bug fades, 4 columns of katakana drip down, the name pill flies (~0.6 s) into the list and becomes the newest tag. All of it in the tech's category color. Score += maxHp × 100.
- A bug reaching the ship: shake, red flash, hull −34%. The bug goes back to the top with full HP, so the game stays winnable. Hull bar: green > 60, orange > 30, red below.
- Hull 0: everything freezes, blur, red tint, "SYSTEM FAILURE", "The Matrix has you." (small, muted), score, "x of 29 unlocked", button "Follow the white rabbit 🐇".
- All dead (after the last name lands): "THERE IS NO BUG", score, button "Down the rabbit hole again 🐇", and the full stack grouped by category.
- Off screen or tab hidden: pause. Back on screen it stays paused until "Click to resume" ("Tap to resume" on touch devices).
- Rabbit button or a page refresh = full reset. Nothing is stored.

## Decisions

- **DOM sprites + one rAF loop (not canvas, not React state per frame).** Game state lives in a ref. Each frame writes `transform` straight to the DOM. React state only holds the slow stuff: status, score, hull, unlocked. Same idea as the bullets, keeps CSS masks, SVG and real text labels.
- **Pure game rules.** `createGame`, `stepGame(state, dt) → { state, events }`, `fireLaser`, `clampAim`. No DOM, so they are unit tested.
- **Click only, never pointerdown.** Tap = one shot, swipe = page scroll. `touch-action: manipulation` on the arena kills double-tap zoom and the tap delay. Fire cap ~8/s.
- **Aim cone.** The laser angle is clamped to ±75° from straight up. A click below or next to the ship fires up at the cone edge, never down (a real bug found in the prototype).
- **Bigger hit radius on touch** (fingers are not mice).
- **`dt` capped at 50 ms**, so a slow frame never jumps a bug into the ship.
- **Failed beats won** if both happen in the same frame.
- **Bugs:** the two given SVGs are really PNGs inside an SVG, single-color silhouettes. Used as CSS `mask-image` with a `background-color`, rotated 180°, 36 px. Color = the tech's brand color, muted (`saturate(.55) brightness(.85)`, soft glow).
- **Short label on the bug**, full name in the list (see the stack table).
- **Ship: "V4 hovercraft"**, an original vector drawing (SVG below), 56 px wide on desktop, 44 px on phones, cyan hover rings pulse. Not the movie ship, not the given PNG.
- **Lasers:** 2×10 px (2×8 on phones), pure red, fading tail, small red glow.
- **Matrix side streams:** 4 falling katakana columns on each side of the arena, white glowing head.
- **Unlocked list = terminal tags** (`$ stack --unlocked`). A fixed-height box, reserved even when empty so the arena never shifts: 3 tag rows on desktop, 2 on phones. Tags wrap, newest first (highlighted); older tags drop off the end. No scrolling on either axis. A `7/29` counter sits in the header. The flying name pill lands at the start of the list.
- **Category colors** for tags, kill effect and the win list: ai violet `#a78bfa`, frontend green `#00ff41`, backend cyan `#22d3ee`, workflow silver `#e5e5e5`, languages lime `#bef264`. Shades of green were tried and rejected (AI came out unreadable).
- **Fonts:** title, tags and buttons in VT323 (`--font-terminal`), rest monospace.

## The stack

| Name | Bug label | Category | Brand color |
|---|---|---|---|
| Claude | Claude | ai | `#d97757` |
| Agentic AI | Agentic | ai | `#10b981` |
| Orchestration | Orchestr | ai | `#c084fc` |
| LangGraph | LangGrph | ai | `#4fd1c5` |
| RAG | RAG | ai | `#22d3ee` |
| MCP | MCP | ai | `#f97316` |
| Eval | Eval | ai | `#818cf8` |
| Cursor | Cursor | ai | `#e5e5e5` |
| React | React | frontend | `#61dafb` |
| Redux | Redux | frontend | `#9b6bdf` |
| Chakra UI | Chakra | frontend | `#319795` |
| Vite | Vite | frontend | `#bd34fe` |
| Figma | Figma | frontend | `#a259ff` |
| Node | Node | backend | `#5fa04e` |
| Express | Express | backend | `#a3a3a3` |
| GraphQL | GraphQL | backend | `#e535ab` |
| MongoDB | Mongo | backend | `#47a248` |
| Kafka | Kafka | backend | `#d4d4d4` |
| BullMQ | BullMQ | backend | `#ef4444` |
| Microservices | µService | backend | `#94a3b8` |
| Git | Git | workflow | `#f05032` |
| Nx | Nx | workflow | `#4c8bf5` |
| Agile Scrum | Scrum | workflow | `#f59e0b` |
| Vitest | Vitest | workflow | `#a3e635` |
| Jest | Jest | workflow | `#c21325` |
| Playwright | Playwrt | workflow | `#2ead33` |
| TypeScript | TS | languages | `#3178c6` |
| JavaScript | JS | languages | `#f7df1e` |
| Python | Python | languages | `#ffd43b` |

Win screen list, in this order:

```
$ stack --all
ai         claude agentic-ai orchestration langgraph rag mcp eval cursor
frontend   react redux chakra-ui vite figma
backend    node express graphql mongodb kafka bullmq microservices
workflow   git nx agile-scrum vitest jest playwright
languages  typescript javascript python
```

## Where things live

- `src/features/stackInvaders/`
  - `StackInvadersSection.tsx` + `stackInvaders.css` + `stack.utils.ts` at the root
  - `engine/`: pure rules (`game.consts/types/utils`, `step`, `geometry`, `laser`, `units`, `aim`, `spawn`); imports nothing from the other folders
  - `loop/`: `useStackInvaders` is a short list of steps (`useGameLoop`, `useGameEvents`, `usePauseWhenHidden`, `useTimeouts`) plus `ui.utils`, `dom.utils`, `dom.consts`
  - `arena/`: `GameArena`, `StackBug`, `Laser`, `HovercraftShip`, `KillBurst`, `DripColumn`, `SideStreams`
  - `hud/`: `HullBar`, `UnlockedStack`, `hud.utils`, `hud.consts`
  - `overlay/`: `GameOverlay`, `StartOverlay`, `GameResult`, `RabbitButton`, `StackSummary`
- `src/content/stack.ts` + zod schema (name, label ≤ 8 chars, category, color, sprite `a | b`)
- `src/config/stackInvaders.config.ts`: speeds, waves, lanes, HP range, hull damage, fire cap, aim cone, hit radius (mouse / touch), sizes
- `src/assets/stack-invaders/bug-a.png`, `bug-b.png` (pulled out of the given SVGs)
- `SECTION_IDS.stackInvaders`, rendered in `HomePage` between `BulletTimeSection` and `JourneySection`

Section follows the page rules: no opaque background, the page rain shows through.

## Accessibility and reduced motion

- Reduced motion: no loop. A static screen shows the grouped stack with "Motion is off. Here's the stack."
- The arena is focusable with a visible ring. Space / Enter fires straight up.
- Score (5 digits, max 11,600 = 29 × 4 × 100) and the unlocked list are `aria-live="polite"`. Bugs, lasers, ship and streams are `aria-hidden`.

## Testing

- Unit (first, TDD): `stepGame` (movement × dt, hit, kill + score, ship hit + respawn, failed, won, failed beats won, dt cap), `clampAim` (up, 45°, cone edge, below, straight under), spawn (no overlap, HP 1–4, seeded rng), fire cap, hit radius, stack schema (unique names, label length, category).
- Component: start overlay starts the game, fail → rabbit resets, reduced motion shows the static stack, live region updates on kill.
- E2E: section renders after Neo, a click adds a laser, axe clean on start / fail / win.
- `mobile-check` on all 5 phones (incl. Z Fold 344×882): arena, HUD and tag box fit (box height constant), no overflow.
- I play it in `pnpm dev` before anything is committed.

## Ship SVG (V4 hovercraft)

viewBox `0 0 100 124`. Rings pulse (`opacity` 1 → .65, 1.2 s).

```svg
<path d="M38 46 L18 40 M62 46 L82 40 M38 58 L14 58 M62 58 L86 58 M40 70 L20 76 M60 70 L80 76" stroke="#7d9188" stroke-width="2.5" stroke-linecap="round"/>
<rect x="24" y="26" width="52" height="6" rx="2" fill="#3d4a44"/>
<rect x="24" y="90" width="52" height="6" rx="2" fill="#3d4a44"/>
<path d="M50 4 C60 14 66 30 66 60 L64 110 H36 L34 60 C34 30 40 14 50 4 Z" fill="#6a7670"/>
<path d="M50 4 C60 14 66 30 66 60 L64 110 H50 Z" fill="#525d58"/>
<rect x="42" y="46" width="16" height="2" fill="#2b3a33"/>
<rect x="42" y="64" width="16" height="2" fill="#2b3a33"/>
<rect x="42" y="82" width="16" height="2" fill="#2b3a33"/>
<rect x="46" y="18" width="8" height="14" rx="3" fill="#20c850"/>
<rect x="47" y="19" width="2" height="8" fill="#b8ffc8"/>
<!-- ring at (24,29) (76,29) (22,93) (78,93) r=8, and (22,112) (78,112) r=7 -->
<g class="ring">
  <circle cx="X" cy="Y" r="R" fill="#2b3a33" stroke="#7fd6e8" stroke-width="3"/>
  <circle cx="X" cy="Y" r="R*0.35" fill="#7fd6e8"/>
</g>
```

## Out of scope

Sound, high scores, levels after the win, power-ups, moving the ship.
