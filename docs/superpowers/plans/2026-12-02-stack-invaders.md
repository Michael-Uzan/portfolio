# Stack Invaders Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A playable "Stack Invaders" section between the bullet-time section and the Journey: shoot bugs labeled with Michael's stack, each kill drops the tech into a terminal list.

**Architecture:** Pure game rules (`createGame`, `stepGame`, `fireLaser`, `clampAim`) hold all logic and are unit tested. One rAF loop in `useStackInvaders` keeps the game state in a ref, writes sprite positions straight to the DOM, and only pushes slow values (status, score, hull, unlocked) into React state. Components are thin.

**Tech Stack:** React 19, TypeScript strict (`noUncheckedIndexedAccess`), Tailwind 4, zod 4, Vitest + Testing Library, Playwright + axe, lucide-react (`Rabbit`).

**Spec:** `docs/superpowers/specs/2026-12-02-stack-invaders-design.md` (read it first).

## Global Constraints

- Branch `feat/stack-invaders` (already created, spec committed as `c49d2b6`).
- **No commits per task.** Repo rule: nothing is committed before Michael has seen it running. Each task ends with green checks; the single commit + PR happen in Task 10 after his OK. Stage files by name, never `git add -A`.
- Files ≤ 200 lines, tests ≤ 300 (ESLint `max-lines`).
- Components = arrow consts. Hooks, utils, module logic = `function name() {}`. Always braces. Blank line before `return`.
- No module-level consts in components, hooks or `.utils.ts`. Tuning numbers → `src/config/stackInvaders.config.ts`. Types → `.types.ts`.
- Actions fire on `click`, never `pointerdown`/`touchstart`.
- Section must not have an opaque background (the page rain shows through).
- `usePrefersReducedMotion()` true → no loop, static stack.
- Test setup defaults to reduced motion ON (`src/test/setup.ts`). Tests that need the game call `mockMatchMedia([])` in `beforeEach`.
- Category colors: languages `#bef264`, frontend `#00ff41`, backend `#22d3ee`, ai `#a78bfa`, workflow `#e5e5e5`.
- Copy: title "EXTERMINATE THE STACK BUGS", kicker "NO BUGS IN THE MATRIX", start "Wake up, Neo…" / "The bugs have you. Click anywhere to fire.", fail "SYSTEM FAILURE" + "Follow the white rabbit", win "THERE IS NO BUG" + "Down the rabbit hole again", pause "Paused" + "Tap to resume", reduced motion "Motion is off. Here's the stack."
- Before handing back any task: `pnpm lint && pnpm typecheck && pnpm test` green.

## File map

| File | Responsibility |
|---|---|
| `src/assets/stack-invaders/bug-a.png`, `bug-b.png` | bug silhouettes pulled out of the given SVGs |
| `src/content/stack.schemas.ts` | zod: category enum, item, stack (unique names) |
| `src/content/stack.ts` | the 22 techs |
| `src/types/stack.types.ts` | `StackItem`, `StackCategory`, `StackSprite` (z.infer) |
| `src/config/stackInvaders.config.ts` | every tuning number + category colors + bug filter |
| `src/features/stackInvaders/game.types.ts` | `Bug`, `Laser`, `GameState`, `GameStatus`, `GameEvent`, `ArenaSize`, `Point`, `StepResult` |
| `src/features/stackInvaders/stack.utils.ts` | `groupByCategory`, `categoryColor` |
| `src/features/stackInvaders/spawn.utils.ts` | `createBugs` (lanes, waves, HP) |
| `src/features/stackInvaders/aim.utils.ts` | `clampAim` |
| `src/features/stackInvaders/game.utils.ts` | `createGame`, `startGame`, `pauseGame`, `canFire`, `fireLaser`, `stepGame` |
| `src/features/stackInvaders/hud.utils.ts` | `hullLevel`, `formatScore` |
| `src/features/stackInvaders/useGameLoop.ts` | rAF loop on/off |
| `src/features/stackInvaders/useStackInvaders.utils.ts` | `initialUi`, `applyEvents`, `toArenaPoint`, `writeFrame`, `setPips`, `flash` |
| `src/features/stackInvaders/useStackInvaders.types.ts` | `GameUi`, `Burst` |
| `src/features/stackInvaders/useStackInvaders.ts` | orchestration: state ref, events → DOM/UI, pause, restart |
| `src/features/stackInvaders/stackSprites.ts` | sprite id → imported PNG url |
| `src/features/stackInvaders/sideStreams.utils.ts` | `buildStreams` |
| `src/features/stackInvaders/stackInvaders.css` | keyframes (glitch, shake, drip, stream fall, ring pulse) |
| `StackBug.tsx`, `HovercraftShip.tsx`, `SideStreams.tsx`, `HullBar.tsx`, `UnlockedStack.tsx`, `StackSummary.tsx`, `KillBurst.tsx`, `GameOverlay.tsx`, `GameArena.tsx`, `StackInvadersSection.tsx` | UI |
| `src/consts/sections.consts.ts`, `src/pages/HomePage.tsx` | mount the section |
| `e2e/stackInvaders.spec.ts` | e2e + axe |

---

### Task 1: Stack content, schema, types, assets

**Files:**
- Create: `src/content/stack.schemas.ts`, `src/content/stack.ts`, `src/types/stack.types.ts`, `src/assets/stack-invaders/bug-a.png`, `src/assets/stack-invaders/bug-b.png`
- Modify: `src/content/content.test.ts` (append a describe block)

**Interfaces:**
- Produces: `stackSchema`, `stackCategorySchema` (`.options` = category order), `stack: readonly StackItem[]`, types `StackItem { name; label; category; color; sprite }`, `StackCategory`, `StackSprite = 'a' | 'b'`.

- [ ] **Step 1: Extract the bug PNGs**

The given SVGs only wrap a base64 PNG. Pull them out:

```bash
mkdir -p src/assets/stack-invaders
grep -o 'base64,[^"]*' "$HOME/Downloads/bug.svg" | head -1 | cut -d, -f2 | base64 -d > src/assets/stack-invaders/bug-a.png
grep -o 'base64,[^"]*' "$HOME/Downloads/bug 2.svg" | head -1 | cut -d, -f2 | base64 -d > src/assets/stack-invaders/bug-b.png
sips -g pixelWidth -g pixelHeight -g hasAlpha src/assets/stack-invaders/*.png
```

Expected: both 179×189, `hasAlpha: yes`.

- [ ] **Step 2: Write the failing content test** (append to `src/content/content.test.ts`, add imports at the top)

```ts
import { stack } from './stack';
import { stackSchema } from './stack.schemas';

const tech = { name: 'React', label: 'React', category: 'frontend', color: '#61dafb', sprite: 'a' } as const;

describe('stack content', () => {
  it('passes the stack schema', () => {
    const result = stackSchema.safeParse(stack);
    expect(result.error?.issues).toBeUndefined();
  });

  it('has 22 techs', () => {
    expect(stack).toHaveLength(22);
  });

  it('rejects duplicate names', () => {
    expect(stackSchema.safeParse([tech, tech]).success).toBe(false);
  });

  it('rejects a bug label longer than 8 characters', () => {
    expect(stackSchema.safeParse([{ ...tech, label: 'Microservices' }]).success).toBe(false);
  });

  it('rejects an unknown category', () => {
    expect(stackSchema.safeParse([{ ...tech, category: 'devops' }]).success).toBe(false);
  });

  it('rejects a color that is not #rrggbb', () => {
    expect(stackSchema.safeParse([{ ...tech, color: 'red' }]).success).toBe(false);
  });
});
```

- [ ] **Step 3: Run it, expect FAIL** — `pnpm vitest run src/content/content.test.ts` → cannot resolve `./stack`.

- [ ] **Step 4: Schema** — `src/content/stack.schemas.ts`

```ts
import { z } from 'zod';

/** Order here is the order of the groups on the win screen. */
export const stackCategorySchema = z.enum(['languages', 'frontend', 'backend', 'ai', 'workflow']);

export const stackItemSchema = z.object({
  name: z.string().min(1),
  /** Short text on the bug itself; the full name goes in the list. */
  label: z.string().min(1).max(8),
  category: stackCategorySchema,
  /** Brand color; the bug shows it muted. */
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  sprite: z.enum(['a', 'b']),
});

/** One bug per tech, so names must be unique. */
export const stackSchema = z
  .array(stackItemSchema)
  .min(1)
  .refine((items) => new Set(items.map((item) => item.name)).size === items.length, {
    message: 'stack names must be unique',
  });
```

- [ ] **Step 5: Types** — `src/types/stack.types.ts`

```ts
import type { z } from 'zod';
import type { stackCategorySchema, stackItemSchema } from '@/content/stack.schemas';

export type StackItem = z.infer<typeof stackItemSchema>;
export type StackCategory = z.infer<typeof stackCategorySchema>;
export type StackSprite = StackItem['sprite'];
```

- [ ] **Step 6: Content** — `src/content/stack.ts`

```ts
import type { StackItem } from '@/types/stack.types';

/** Michael's stack. Each entry becomes one bug; the order here is the win-screen order inside a group. */
export const stack: readonly StackItem[] = [
  { name: 'TypeScript', label: 'TS', category: 'languages', color: '#3178c6', sprite: 'a' },
  { name: 'JavaScript', label: 'JS', category: 'languages', color: '#f7df1e', sprite: 'b' },
  { name: 'Python', label: 'Python', category: 'languages', color: '#ffd43b', sprite: 'a' },
  { name: 'React', label: 'React', category: 'frontend', color: '#61dafb', sprite: 'b' },
  { name: 'Redux', label: 'Redux', category: 'frontend', color: '#9b6bdf', sprite: 'a' },
  { name: 'Chakra UI', label: 'Chakra', category: 'frontend', color: '#319795', sprite: 'b' },
  { name: 'Figma', label: 'Figma', category: 'frontend', color: '#a259ff', sprite: 'a' },
  { name: 'Node', label: 'Node', category: 'backend', color: '#5fa04e', sprite: 'b' },
  { name: 'Express', label: 'Express', category: 'backend', color: '#a3a3a3', sprite: 'a' },
  { name: 'GraphQL', label: 'GraphQL', category: 'backend', color: '#e535ab', sprite: 'b' },
  { name: 'MongoDB', label: 'Mongo', category: 'backend', color: '#47a248', sprite: 'a' },
  { name: 'Kafka', label: 'Kafka', category: 'backend', color: '#d4d4d4', sprite: 'b' },
  { name: 'BullMQ', label: 'BullMQ', category: 'backend', color: '#ef4444', sprite: 'a' },
  { name: 'Microservices', label: 'µService', category: 'backend', color: '#94a3b8', sprite: 'b' },
  { name: 'Claude', label: 'Claude', category: 'ai', color: '#d97757', sprite: 'a' },
  { name: 'Agentic AI', label: 'Agentic', category: 'ai', color: '#10b981', sprite: 'b' },
  { name: 'RAG', label: 'RAG', category: 'ai', color: '#22d3ee', sprite: 'a' },
  { name: 'MCP', label: 'MCP', category: 'ai', color: '#f97316', sprite: 'b' },
  { name: 'Cursor', label: 'Cursor', category: 'ai', color: '#e5e5e5', sprite: 'a' },
  { name: 'Git', label: 'Git', category: 'workflow', color: '#f05032', sprite: 'b' },
  { name: 'Nx', label: 'Nx', category: 'workflow', color: '#4c8bf5', sprite: 'a' },
  { name: 'Agile Scrum', label: 'Scrum', category: 'workflow', color: '#f59e0b', sprite: 'b' },
];
```

- [ ] **Step 7: Run, expect PASS** — `pnpm vitest run src/content/content.test.ts`, then `pnpm lint && pnpm typecheck`.

---

### Task 2: Config, game types, stack + spawn utils

**Files:**
- Create: `src/config/stackInvaders.config.ts`, `src/features/stackInvaders/game.types.ts`, `src/features/stackInvaders/stack.utils.ts`, `src/features/stackInvaders/spawn.utils.ts`
- Test: `src/features/stackInvaders/stack.utils.test.ts`, `src/features/stackInvaders/spawn.utils.test.ts`

**Interfaces:**
- Consumes: `StackItem`, `StackCategory`, `stackCategorySchema` (Task 1); `between`, `intBetween`, `createSeededRandom` from `@/utils/random.utils`; `Random` from `@/types/random.types`.
- Produces: `STACK_INVADERS`, `STACK_CATEGORY_COLORS: Record<StackCategory, string>`; types below; `groupByCategory(items) → { category, items }[]`, `categoryColor(name, items?) → string`; `createBugs(items, random) → Bug[]`.

- [ ] **Step 1: Config** — `src/config/stackInvaders.config.ts`

```ts
import type { StackCategory } from '@/types/stack.types';

/** Game tuning. Positions are % of the arena (x: 0 left → 100 right, y: 0 top → 100 bottom). */
export const STACK_INVADERS = {
  lanes: 6,
  /** Random sideways nudge per bug; must stay below half a lane gap so bugs in a row never touch. */
  laneJitterPct: 3,
  rowGapPct: 24,
  firstRowYPct: -6,
  rowJitterPct: 8,
  /** Fall speed in %/s; each later wave adds `waveSpeedStepPct`. */
  speedPct: [2.2, 3.6],
  waveSpeedStepPct: 0.5,
  hp: [1, 4],
  pointsPerHp: 100,
  ship: { xPct: 50, noseYPct: 86 },
  /** A bug centre at or below this line has hit the ship. */
  shipLineYPct: 84,
  respawnYPct: -8,
  hullDamage: 34,
  /** Laser speed in arena heights per second — much faster than any bug. */
  laserSpeed: 1.4,
  maxLasers: 16,
  fireRatePerS: 8,
  /** Aim is clamped to this many degrees either side of straight up, so a shot never goes down. */
  maxAimDeg: 75,
  /** Fingers are less precise than a mouse. */
  hitRadiusPx: { mouse: 16, touch: 22 },
  /** A slow frame or a tab switch never moves things more than this. */
  maxDtMs: 50,
  hull: { okAbove: 60, warnAbove: 30 },
  hitFlashMs: 200,
  /** Name pill flight from the dead bug to the list; the win screen waits for the last one. */
  flyMs: 600,
  burstMs: 900,
  burstColumns: 4,
  burstGlyphs: 4,
  streams: { perSide: 4, length: 40, durationS: [3, 7], delayS: [0, 6] },
  /** Brand colors, toned down so they sit inside the green/black page. */
  bugFilter: 'saturate(.55) brightness(.85) drop-shadow(0 0 3px var(--bug))',
} as const;

export const STACK_CATEGORY_COLORS: Record<StackCategory, string> = {
  languages: '#bef264',
  frontend: '#00ff41',
  backend: '#22d3ee',
  ai: '#a78bfa',
  workflow: '#e5e5e5',
};
```

- [ ] **Step 2: Types** — `src/features/stackInvaders/game.types.ts`

```ts
export type GameStatus = 'ready' | 'playing' | 'paused' | 'failed' | 'won';

export interface Point {
  x: number;
  y: number;
}

export interface ArenaSize {
  width: number;
  height: number;
}

export interface Bug extends Point {
  /** The tech name; unique, so it doubles as the id. */
  id: string;
  name: string;
  /** Fall speed, %/s. */
  speed: number;
  hp: number;
  maxHp: number;
  alive: boolean;
}

export interface Laser extends Point {
  id: number;
  /** Velocity in %/s on each axis. */
  vx: number;
  vy: number;
  angleDeg: number;
}

export interface GameState {
  status: GameStatus;
  bugs: readonly Bug[];
  lasers: readonly Laser[];
  score: number;
  hull: number;
  nextLaserId: number;
  lastShotMs: number;
}

export type GameEvent =
  | { type: 'hit'; bugId: string; hp: number }
  | { type: 'kill'; bugId: string; name: string; points: number }
  | { type: 'shipHit'; bugId: string }
  | { type: 'failed' }
  | { type: 'won' };

export interface StepResult {
  state: GameState;
  events: GameEvent[];
}

export interface StackGroup {
  category: StackCategory;
  items: readonly StackItem[];
}
```

Add `import type { StackCategory, StackItem } from '@/types/stack.types';` at the top of `game.types.ts`.

- [ ] **Step 3: Failing tests** — `src/features/stackInvaders/stack.utils.test.ts`

```ts
import { describe, expect, it } from 'vitest';
import { stack } from '@/content/stack';
import { categoryColor, groupByCategory } from './stack.utils';

describe('groupByCategory', () => {
  it('keeps the category order and every tech once', () => {
    const groups = groupByCategory(stack);
    expect(groups.map((group) => group.category)).toEqual([
      'languages',
      'frontend',
      'backend',
      'ai',
      'workflow',
    ]);
    expect(groups.flatMap((group) => group.items)).toHaveLength(stack.length);
  });

  it('keeps content order inside a group', () => {
    const languages = groupByCategory(stack)[0];
    expect(languages?.items.map((item) => item.name)).toEqual(['TypeScript', 'JavaScript', 'Python']);
  });
});

describe('categoryColor', () => {
  it('returns the color of the tech category', () => {
    expect(categoryColor('Kafka')).toBe('#22d3ee');
    expect(categoryColor('Claude')).toBe('#a78bfa');
  });

  it('falls back to frontend green for an unknown name', () => {
    expect(categoryColor('Cobol')).toBe('#00ff41');
  });
});
```

`src/features/stackInvaders/spawn.utils.test.ts`

```ts
import { describe, expect, it } from 'vitest';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { stack } from '@/content/stack';
import { createSeededRandom } from '@/utils/random.utils';
import { createBugs } from './spawn.utils';

const SEEDS = [1, 7, 42, 1234, 99999];

describe('createBugs', () => {
  it('makes one live bug per tech, all above the arena', () => {
    const bugs = createBugs(stack, createSeededRandom(1));
    expect(bugs.map((bug) => bug.name).sort()).toEqual(stack.map((item) => item.name).sort());
    expect(bugs.every((bug) => bug.alive && bug.y < 0)).toBe(true);
  });

  it.each(SEEDS)('gives every bug 1–4 HP, full (seed %i)', (seed) => {
    for (const bug of createBugs(stack, createSeededRandom(seed))) {
      expect(bug.maxHp).toBeGreaterThanOrEqual(1);
      expect(bug.maxHp).toBeLessThanOrEqual(4);
      expect(bug.hp).toBe(bug.maxHp);
    }
  });

  it.each(SEEDS)('never puts two bugs close together (seed %i)', (seed) => {
    const bugs = createBugs(stack, createSeededRandom(seed));
    for (const [i, a] of bugs.entries()) {
      for (const b of bugs.slice(i + 1)) {
        const apart = Math.abs(a.x - b.x) >= 10 || Math.abs(a.y - b.y) >= 15;
        expect(apart, `${a.name} vs ${b.name}`).toBe(true);
      }
    }
  });

  it('makes later waves faster', () => {
    const bugs = createBugs(stack, createSeededRandom(3));
    const { lanes, speedPct, waveSpeedStepPct } = STACK_INVADERS;
    const lastWave = bugs.slice(lanes * 3);
    expect(lastWave.every((bug) => bug.speed >= speedPct[0] + 3 * waveSpeedStepPct)).toBe(true);
  });

  it('is deterministic for a seed', () => {
    expect(createBugs(stack, createSeededRandom(5))).toEqual(createBugs(stack, createSeededRandom(5)));
  });
});
```

- [ ] **Step 4: Run, expect FAIL** — `pnpm vitest run src/features/stackInvaders` → modules not found.

- [ ] **Step 5: Implement** — `src/features/stackInvaders/stack.utils.ts`

```ts
import { STACK_CATEGORY_COLORS } from '@/config/stackInvaders.config';
import { stack } from '@/content/stack';
import { stackCategorySchema } from '@/content/stack.schemas';
import type { StackItem } from '@/types/stack.types';
import type { StackGroup } from './game.types';

/** Groups in schema order, techs in content order; empty groups are dropped. */
export function groupByCategory(items: readonly StackItem[]): StackGroup[] {
  return stackCategorySchema.options
    .map((category) => ({ category, items: items.filter((item) => item.category === category) }))
    .filter((group) => group.items.length > 0);
}

export function categoryColor(name: string, items: readonly StackItem[] = stack): string {
  const category = items.find((item) => item.name === name)?.category ?? 'frontend';

  return STACK_CATEGORY_COLORS[category];
}
```

`src/features/stackInvaders/spawn.utils.ts`

```ts
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import type { Random } from '@/types/random.types';
import type { StackItem } from '@/types/stack.types';
import { between, intBetween } from '@/utils/random.utils';
import type { Bug } from './game.types';

/** Shuffled into lanes; every `lanes` bugs form the next, faster wave above the arena. */
export function createBugs(items: readonly StackItem[], random: Random): Bug[] {
  return shuffle(items, random).map((item, index) => createBug(item, index, random));
}

function createBug(item: StackItem, index: number, random: Random): Bug {
  const { lanes, laneJitterPct, rowGapPct, firstRowYPct, rowJitterPct, speedPct, waveSpeedStepPct, hp } =
    STACK_INVADERS;
  const lane = index % lanes;
  const wave = Math.floor(index / lanes);
  const maxHp = intBetween(hp, random);

  return {
    id: item.name,
    name: item.name,
    x: ((lane + 0.5) / lanes) * 100 + between([-laneJitterPct, laneJitterPct], random),
    y: firstRowYPct - wave * rowGapPct - random() * rowJitterPct,
    speed: between(speedPct, random) + wave * waveSpeedStepPct,
    hp: maxHp,
    maxHp,
    alive: true,
  };
}

function shuffle<T>(items: readonly T[], random: Random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const a = out[i];
    const b = out[j];
    if (a !== undefined && b !== undefined) {
      out[i] = b;
      out[j] = a;
    }
  }

  return out;
}
```

- [ ] **Step 6: Run, expect PASS** — `pnpm vitest run src/features/stackInvaders && pnpm lint && pnpm typecheck`.

---

### Task 3: Aim clamp

**Files:**
- Create: `src/features/stackInvaders/aim.utils.ts`
- Test: `src/features/stackInvaders/aim.utils.test.ts`

**Interfaces:**
- Consumes: `clamp` from `@/utils/math.utils`.
- Produces: `clampAim(dxPx: number, dyPx: number, maxAimDeg: number): number` — radians from straight up, `+` = right.

- [ ] **Step 1: Failing test**

```ts
import { describe, expect, it } from 'vitest';
import { clampAim } from './aim.utils';

const deg = (radians: number) => Math.round((radians * 180) / Math.PI);

describe('clampAim', () => {
  it('straight up is 0', () => {
    expect(deg(clampAim(0, -100, 75))).toBe(0);
  });

  it('up-right at 45° stays 45°', () => {
    expect(deg(clampAim(100, -100, 75))).toBe(45);
  });

  it('up-left is negative', () => {
    expect(deg(clampAim(-100, -100, 75))).toBe(-45);
  });

  it('a nearly flat shot is clamped to the cone edge', () => {
    expect(deg(clampAim(100, -5, 75))).toBe(75);
  });

  it('a click below-right fires up-right at the cone edge, never down', () => {
    expect(deg(clampAim(50, 80, 75))).toBe(75);
  });

  it('a click below-left fires up-left at the cone edge', () => {
    expect(deg(clampAim(-50, 80, 75))).toBe(-75);
  });

  it('a click straight under the ship goes to one edge, not down', () => {
    expect(Math.abs(deg(clampAim(0, 80, 75)))).toBe(75);
  });
});
```

- [ ] **Step 2: Run, expect FAIL** — `pnpm vitest run src/features/stackInvaders/aim.utils.test.ts`.

- [ ] **Step 3: Implement**

```ts
import { clamp } from '@/utils/math.utils';

/** Angle from straight up in radians (+ = right), clamped to ±maxAimDeg so a shot never goes sideways or down. dy < 0 is up. */
export function clampAim(dxPx: number, dyPx: number, maxAimDeg: number): number {
  const max = (maxAimDeg * Math.PI) / 180;

  return clamp(Math.atan2(dxPx, -dyPx), -max, max);
}
```

- [ ] **Step 4: Run, expect PASS**, then lint + typecheck.

---

### Task 4: Game rules

**Files:**
- Create: `src/features/stackInvaders/game.utils.ts`, `src/features/stackInvaders/hud.utils.ts`
- Test: `src/features/stackInvaders/game.utils.test.ts`, `src/features/stackInvaders/hud.utils.test.ts`

**Interfaces:**
- Consumes: Task 2 types/config/`createBugs`, Task 3 `clampAim`.
- Produces:
  - `createGame(items: readonly StackItem[], random: Random): GameState`
  - `startGame(state): GameState` (ready/paused → playing)
  - `pauseGame(state): GameState` (playing → paused, else unchanged)
  - `canFire(lastShotMs: number, nowMs: number): boolean`
  - `fireLaser(state, target: Point, arena: ArenaSize, nowMs: number): GameState`
  - `stepGame(state, dtMs: number, arena: ArenaSize, hitRadiusPx: number): StepResult`
  - `hullLevel(hull: number): 'ok' | 'warn' | 'danger'`, `formatScore(score: number): string`

- [ ] **Step 1: Failing tests** — `src/features/stackInvaders/game.utils.test.ts`

```ts
import { describe, expect, it } from 'vitest';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { stack } from '@/content/stack';
import { createSeededRandom } from '@/utils/random.utils';
import type { Bug, GameState } from './game.types';
import { canFire, createGame, fireLaser, pauseGame, startGame, stepGame } from './game.utils';

const ARENA = { width: 500, height: 500 };
const R = STACK_INVADERS.hitRadiusPx.mouse;

function bug(over: Partial<Bug> = {}): Bug {
  return { id: 'React', name: 'React', x: 50, y: 20, speed: 2, hp: 2, maxHp: 2, alive: true, ...over };
}

function playing(over: Partial<GameState> = {}): GameState {
  return { status: 'playing', bugs: [bug()], lasers: [], score: 0, hull: 100, nextLaserId: 0, lastShotMs: -Infinity, ...over };
}

describe('createGame / start / pause', () => {
  it('starts ready with full hull and one bug per tech', () => {
    const game = createGame(stack, createSeededRandom(1));
    expect(game.status).toBe('ready');
    expect(game.hull).toBe(100);
    expect(game.bugs).toHaveLength(stack.length);
  });

  it('start and pause move between states', () => {
    const game = startGame(createGame(stack, createSeededRandom(1)));
    expect(game.status).toBe('playing');
    expect(pauseGame(game).status).toBe('paused');
    expect(startGame(pauseGame(game)).status).toBe('playing');
  });

  it('pause leaves a finished game alone', () => {
    expect(pauseGame(playing({ status: 'failed' })).status).toBe('failed');
  });
});

describe('stepGame', () => {
  it('does nothing unless playing', () => {
    const state = playing({ status: 'paused' });
    expect(stepGame(state, 16, ARENA, R).state).toBe(state);
  });

  it('moves bugs by speed × dt', () => {
    const { state } = stepGame(playing(), 1000 / 50, ARENA, R);
    expect(state.bugs[0]?.y).toBeCloseTo(20 + 2 * 0.02);
  });

  it('caps dt so a long frame cannot jump a bug into the ship', () => {
    const { state } = stepGame(playing(), 5000, ARENA, R);
    expect(state.bugs[0]?.y).toBeCloseTo(20 + 2 * (STACK_INVADERS.maxDtMs / 1000));
  });

  it('a laser hit takes one hp and emits hit', () => {
    const laser = { id: 0, x: 50, y: 21, vx: 0, vy: 0, angleDeg: 0 };
    const { state, events } = stepGame(playing({ lasers: [laser] }), 16, ARENA, R);
    expect(state.bugs[0]?.hp).toBe(1);
    expect(state.lasers).toHaveLength(0);
    expect(events).toContainEqual({ type: 'hit', bugId: 'React', hp: 1 });
  });

  it('the last hp kills: event, score, bug dead', () => {
    const laser = { id: 0, x: 50, y: 21, vx: 0, vy: 0, angleDeg: 0 };
    const start = playing({ bugs: [bug({ hp: 1, maxHp: 3 }), bug({ id: 'Git', name: 'Git', x: 10 })], lasers: [laser] });
    const { state, events } = stepGame(start, 16, ARENA, R);
    expect(state.bugs[0]?.alive).toBe(false);
    expect(state.score).toBe(300);
    expect(events).toContainEqual({ type: 'kill', bugId: 'React', name: 'React', points: 300 });
  });

  it('a laser that misses keeps flying; one that leaves the arena is dropped', () => {
    const miss = { id: 0, x: 90, y: 50, vx: 0, vy: -10, angleDeg: 0 };
    const gone = { id: 1, x: 50, y: -10, vx: 0, vy: -10, angleDeg: 0 };
    const { state } = stepGame(playing({ lasers: [miss, gone] }), 16, ARENA, R);
    expect(state.lasers.map((laser) => laser.id)).toEqual([0]);
  });

  it('a bug reaching the ship costs hull and respawns at the top with full hp', () => {
    const start = playing({ bugs: [bug({ y: STACK_INVADERS.shipLineYPct, hp: 1, maxHp: 3 })] });
    const { state, events } = stepGame(start, 16, ARENA, R);
    expect(state.hull).toBe(100 - STACK_INVADERS.hullDamage);
    expect(state.bugs[0]).toMatchObject({ y: STACK_INVADERS.respawnYPct, hp: 3, alive: true });
    expect(events).toContainEqual({ type: 'shipHit', bugId: 'React' });
  });

  it('hull at 0 fails the game', () => {
    const start = playing({ hull: 10, bugs: [bug({ y: 99 })] });
    const { state, events } = stepGame(start, 16, ARENA, R);
    expect(state.hull).toBe(0);
    expect(state.status).toBe('failed');
    expect(events).toContainEqual({ type: 'failed' });
  });

  it('the last kill wins', () => {
    const laser = { id: 0, x: 50, y: 21, vx: 0, vy: 0, angleDeg: 0 };
    const { state, events } = stepGame(playing({ bugs: [bug({ hp: 1 })], lasers: [laser] }), 16, ARENA, R);
    expect(state.status).toBe('won');
    expect(events).toContainEqual({ type: 'won' });
  });

  it('a fatal hit in the same frame as a kill still fails', () => {
    const laser = { id: 0, x: 50, y: 21, vx: 0, vy: 0, angleDeg: 0 };
    const start = playing({
      hull: 10,
      lasers: [laser],
      bugs: [bug({ hp: 1 }), bug({ id: 'Git', name: 'Git', x: 10, y: 99 })],
    });
    const { state, events } = stepGame(start, 16, ARENA, R);
    expect(state.status).toBe('failed');
    expect(events).not.toContainEqual({ type: 'won' });
  });
});

describe('fireLaser', () => {
  it('fires from the ship nose toward the target', () => {
    const state = fireLaser(playing(), { x: 50, y: 0 }, ARENA, 1000);
    expect(state.lasers).toHaveLength(1);
    expect(state.lasers[0]).toMatchObject({ x: STACK_INVADERS.ship.xPct, y: STACK_INVADERS.ship.noseYPct, angleDeg: 0 });
    expect(state.lasers[0]?.vy).toBeLessThan(0);
    expect(state.lastShotMs).toBe(1000);
  });

  it('a click below the ship still fires upward', () => {
    const state = fireLaser(playing(), { x: 70, y: 99 }, ARENA, 1000);
    expect(state.lasers[0]?.vy).toBeLessThan(0);
    expect(state.lasers[0]?.angleDeg).toBeCloseTo(STACK_INVADERS.maxAimDeg);
  });

  it('respects the fire cap', () => {
    const once = fireLaser(playing(), { x: 50, y: 0 }, ARENA, 1000);
    expect(fireLaser(once, { x: 50, y: 0 }, ARENA, 1010).lasers).toHaveLength(1);
    expect(canFire(1000, 1000 + 1000 / STACK_INVADERS.fireRatePerS)).toBe(true);
  });

  it('does not fire unless playing', () => {
    expect(fireLaser(playing({ status: 'paused' }), { x: 50, y: 0 }, ARENA, 1000).lasers).toHaveLength(0);
  });
});
```

`src/features/stackInvaders/hud.utils.test.ts`

```ts
import { describe, expect, it } from 'vitest';
import { formatScore, hullLevel } from './hud.utils';

describe('hud utils', () => {
  it.each([
    [100, 'ok'],
    [61, 'ok'],
    [60, 'warn'],
    [31, 'warn'],
    [30, 'danger'],
    [0, 'danger'],
  ] as const)('hull %i is %s', (hull, level) => {
    expect(hullLevel(hull)).toBe(level);
  });

  it('pads the score to 6 digits', () => {
    expect(formatScore(1700)).toBe('001700');
  });
});
```

- [ ] **Step 2: Run, expect FAIL** — `pnpm vitest run src/features/stackInvaders/game.utils.test.ts src/features/stackInvaders/hud.utils.test.ts`.

- [ ] **Step 3: Implement** — `src/features/stackInvaders/game.utils.ts`

```ts
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import type { Random } from '@/types/random.types';
import type { StackItem } from '@/types/stack.types';
import { clampAim } from './aim.utils';
import type { ArenaSize, Bug, GameEvent, GameState, GameStatus, Laser, Point, StepResult } from './game.types';
import { createBugs } from './spawn.utils';

export function createGame(items: readonly StackItem[], random: Random): GameState {
  return {
    status: 'ready',
    bugs: createBugs(items, random),
    lasers: [],
    score: 0,
    hull: 100,
    nextLaserId: 0,
    lastShotMs: -Infinity,
  };
}

export function startGame(state: GameState): GameState {
  return { ...state, status: 'playing' };
}

export function pauseGame(state: GameState): GameState {
  return state.status === 'playing' ? { ...state, status: 'paused' } : state;
}

export function canFire(lastShotMs: number, nowMs: number): boolean {
  return nowMs - lastShotMs >= 1000 / STACK_INVADERS.fireRatePerS;
}

/** Target is in arena %. Speed is the same in px whatever the aim, so velocity is scaled per axis. */
export function fireLaser(state: GameState, target: Point, arena: ArenaSize, nowMs: number): GameState {
  const { ship, maxAimDeg, laserSpeed, maxLasers } = STACK_INVADERS;
  if (state.status !== 'playing' || !canFire(state.lastShotMs, nowMs) || state.lasers.length >= maxLasers) {
    return state;
  }
  const angle = clampAim(
    ((target.x - ship.xPct) / 100) * arena.width,
    ((target.y - ship.noseYPct) / 100) * arena.height,
    maxAimDeg,
  );
  const speedPx = laserSpeed * arena.height;
  const laser: Laser = {
    id: state.nextLaserId,
    x: ship.xPct,
    y: ship.noseYPct,
    vx: ((Math.sin(angle) * speedPx) / arena.width) * 100,
    vy: ((-Math.cos(angle) * speedPx) / arena.height) * 100,
    angleDeg: (angle * 180) / Math.PI,
  };

  return { ...state, lasers: [...state.lasers, laser], nextLaserId: state.nextLaserId + 1, lastShotMs: nowMs };
}

export function stepGame(state: GameState, dtMs: number, arena: ArenaSize, hitRadiusPx: number): StepResult {
  if (state.status !== 'playing') {
    return { state, events: [] };
  }
  const dt = Math.min(dtMs, STACK_INVADERS.maxDtMs) / 1000;
  const events: GameEvent[] = [];
  const moved = state.bugs.map((bug) => (bug.alive ? { ...bug, y: bug.y + bug.speed * dt } : bug));
  const shot = resolveLasers(state.lasers, moved, dt, arena, hitRadiusPx, events);
  const landed = resolveShipHits(shot.bugs, state.hull, events);
  const status = nextStatus(landed.hull, landed.bugs);
  if (status !== 'playing') {
    events.push({ type: status });
  }

  return {
    state: { ...state, bugs: landed.bugs, lasers: shot.lasers, hull: landed.hull, score: state.score + shot.points, status },
    events,
  };
}

function resolveLasers(
  lasers: readonly Laser[],
  bugs: Bug[],
  dt: number,
  arena: ArenaSize,
  hitRadiusPx: number,
  events: GameEvent[],
): { lasers: Laser[]; bugs: Bug[]; points: number } {
  const flying: Laser[] = [];
  let points = 0;
  for (const laser of lasers) {
    const next = { ...laser, x: laser.x + laser.vx * dt, y: laser.y + laser.vy * dt };
    if (isOutside(next)) {
      continue;
    }
    const index = bugs.findIndex((bug) => bug.alive && distancePx(bug, next, arena) < hitRadiusPx);
    const target = bugs[index];
    if (!target) {
      flying.push(next);
      continue;
    }
    const hp = target.hp - 1;
    bugs[index] = { ...target, hp, alive: hp > 0 };
    events.push({ type: 'hit', bugId: target.id, hp });
    if (hp <= 0) {
      const gained = target.maxHp * STACK_INVADERS.pointsPerHp;
      points += gained;
      events.push({ type: 'kill', bugId: target.id, name: target.name, points: gained });
    }
  }

  return { lasers: flying, bugs, points };
}

function resolveShipHits(bugs: Bug[], hull: number, events: GameEvent[]): { bugs: Bug[]; hull: number } {
  const { shipLineYPct, respawnYPct, hullDamage } = STACK_INVADERS;
  let left = hull;
  const next = bugs.map((bug) => {
    if (!bug.alive || bug.y < shipLineYPct) {
      return bug;
    }
    left = Math.max(0, left - hullDamage);
    events.push({ type: 'shipHit', bugId: bug.id });

    return { ...bug, y: respawnYPct, hp: bug.maxHp };
  });

  return { bugs: next, hull: left };
}

/** Failed is checked first, so a fatal hit beats a last kill in the same frame. */
function nextStatus(hull: number, bugs: readonly Bug[]): GameStatus {
  if (hull <= 0) {
    return 'failed';
  }
  if (bugs.every((bug) => !bug.alive)) {
    return 'won';
  }

  return 'playing';
}

function isOutside({ x, y }: Point): boolean {
  return x < -5 || x > 105 || y < -5 || y > 105;
}

function distancePx(a: Point, b: Point, arena: ArenaSize): number {
  return Math.hypot(((a.x - b.x) / 100) * arena.width, ((a.y - b.y) / 100) * arena.height);
}
```

(If this passes 200 lines after Prettier, move `resolveLasers`, `resolveShipHits`, `isOutside`, `distancePx` to `step.utils.ts` and import them.)

`src/features/stackInvaders/hud.utils.ts`

```ts
import { STACK_INVADERS } from '@/config/stackInvaders.config';

export function hullLevel(hull: number): 'ok' | 'warn' | 'danger' {
  if (hull > STACK_INVADERS.hull.okAbove) {
    return 'ok';
  }
  if (hull > STACK_INVADERS.hull.warnAbove) {
    return 'warn';
  }

  return 'danger';
}

export function formatScore(score: number): string {
  return String(score).padStart(6, '0');
}
```

- [ ] **Step 4: Run, expect PASS**, then `pnpm lint && pnpm typecheck`.

---

### Task 5: Game loop + UI state utils

**Files:**
- Create: `src/features/stackInvaders/useGameLoop.ts`, `src/features/stackInvaders/useStackInvaders.types.ts`, `src/features/stackInvaders/useStackInvaders.utils.ts`
- Test: `src/features/stackInvaders/useGameLoop.test.ts`, `src/features/stackInvaders/useStackInvaders.utils.test.ts`

**Interfaces:**
- Consumes: Task 2/4 types and `GameState`.
- Produces:
  - `useGameLoop(running: boolean, onFrame: (dtMs: number) => void): void`
  - `GameUi { status: GameStatus; score: number; hull: number; unlocked: readonly string[]; round: number }`
  - `Burst { id: string; name: string; color: string; x: number; y: number; from: { left: number; top: number } | null }`
  - `initialUi(round?: number): GameUi`
  - `applyEvents(ui: GameUi, state: GameState, events: readonly GameEvent[]): GameUi` (keeps `playing` while the engine says `won`; the hook shows `won` after `flyMs`)
  - `toArenaPoint(clientX: number, clientY: number, rect: { left; top; width; height }): Point`
  - `writeFrame(state: GameState, bugEls: ReadonlyMap<string, HTMLElement>, laserEls: readonly (HTMLElement | null)[]): void`
  - `setPips(el: HTMLElement, hp: number): void`, `flash(el: HTMLElement, attr: string, ms: number): void`

- [ ] **Step 1: Failing tests** — `src/features/stackInvaders/useGameLoop.test.ts`

```ts
import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useGameLoop } from './useGameLoop';

describe('useGameLoop', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 16));
    vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('calls onFrame with a dt while running', () => {
    const onFrame = vi.fn();
    renderHook(() => useGameLoop(true, onFrame));
    vi.advanceTimersByTime(100);
    expect(onFrame.mock.calls.length).toBeGreaterThan(3);
    expect(onFrame.mock.calls[1]?.[0]).toBeGreaterThan(0);
  });

  it('stops when running turns false', () => {
    const onFrame = vi.fn();
    const { rerender } = renderHook(({ running }) => useGameLoop(running, onFrame), { initialProps: { running: true } });
    vi.advanceTimersByTime(50);
    rerender({ running: false });
    const calls = onFrame.mock.calls.length;
    vi.advanceTimersByTime(200);
    expect(onFrame.mock.calls.length).toBe(calls);
  });
});
```

`src/features/stackInvaders/useStackInvaders.utils.test.ts`

```ts
import { describe, expect, it } from 'vitest';
import type { GameState } from './game.types';
import { applyEvents, initialUi, setPips, toArenaPoint, writeFrame } from './useStackInvaders.utils';

function state(over: Partial<GameState> = {}): GameState {
  return { status: 'playing', bugs: [], lasers: [], score: 0, hull: 100, nextLaserId: 0, lastShotMs: 0, ...over };
}

describe('applyEvents', () => {
  it('returns the same ui when nothing happened', () => {
    const ui = initialUi();
    expect(applyEvents(ui, state(), [])).toBe(ui);
  });

  it('copies score, hull and status from the engine', () => {
    const ui = applyEvents(initialUi(), state({ score: 300, hull: 66 }), [{ type: 'shipHit', bugId: 'Git' }]);
    expect(ui).toMatchObject({ score: 300, hull: 66, status: 'playing' });
  });

  it('shows failed at once', () => {
    expect(applyEvents(initialUi(), state({ status: 'failed', hull: 0 }), [{ type: 'failed' }]).status).toBe('failed');
  });

  it('keeps playing while the last name is still flying to the list', () => {
    expect(applyEvents(initialUi(), state({ status: 'won' }), [{ type: 'won' }]).status).toBe('playing');
  });
});

describe('toArenaPoint', () => {
  it('converts client px to arena %', () => {
    expect(toArenaPoint(150, 250, { left: 100, top: 200, width: 200, height: 100 })).toEqual({ x: 25, y: 50 });
  });
});

describe('DOM writers', () => {
  it('writeFrame positions bugs, marks the dead and hides unused lasers', () => {
    const bugEl = document.createElement('div');
    const used = document.createElement('div');
    const unused = document.createElement('div');
    const game = state({
      bugs: [{ id: 'Git', name: 'Git', x: 10, y: 20, speed: 1, hp: 0, maxHp: 1, alive: false }],
      lasers: [{ id: 0, x: 50, y: 60, vx: 0, vy: -1, angleDeg: 30 }],
    });
    writeFrame(game, new Map([['Git', bugEl]]), [used, unused]);
    expect(bugEl.style.left).toBe('10%');
    expect(bugEl.style.top).toBe('20%');
    expect(bugEl.hasAttribute('data-dead')).toBe(true);
    expect(used.hidden).toBe(false);
    expect(used.style.transform).toContain('rotate(30deg)');
    expect(unused.hidden).toBe(true);
  });

  it('setPips turns off the pips past the current hp', () => {
    const el = document.createElement('div');
    el.innerHTML = '<i data-pip></i><i data-pip></i><i data-pip></i>';
    setPips(el, 1);
    const off = [...el.querySelectorAll('[data-pip]')].map((pip) => pip.hasAttribute('data-off'));
    expect(off).toEqual([false, true, true]);
  });
});
```

- [ ] **Step 2: Run, expect FAIL.**

- [ ] **Step 3: Implement** — `src/features/stackInvaders/useGameLoop.ts`

```ts
import { useEffect, useRef } from 'react';

/** One rAF loop while `running`; onFrame gets the ms since the last frame. Always calls the latest onFrame. */
export function useGameLoop(running: boolean, onFrame: (dtMs: number) => void): void {
  const onFrameRef = useRef(onFrame);

  useEffect(() => {
    onFrameRef.current = onFrame;
  });

  useEffect(() => {
    if (!running) {
      return undefined;
    }
    let last = performance.now();
    let id = requestAnimationFrame(function tick(now: number) {
      onFrameRef.current(now - last);
      last = now;
      id = requestAnimationFrame(tick);
    });

    return () => {
      cancelAnimationFrame(id);
    };
  }, [running]);
}
```

`src/features/stackInvaders/useStackInvaders.types.ts`

```ts
import type { GameStatus } from './game.types';

/** The slow-changing part of the game that React renders. */
export interface GameUi {
  status: GameStatus;
  score: number;
  hull: number;
  /** Tech names in kill order, added when their pill lands in the list. */
  unlocked: readonly string[];
  /** Bumped on restart so bug elements remount. */
  round: number;
}

/** A dying bug: katakana drip at (x, y) % and a name pill flying from `from` (viewport px) to the list. */
export interface Burst {
  id: string;
  name: string;
  color: string;
  x: number;
  y: number;
  from: { left: number; top: number } | null;
}
```

`src/features/stackInvaders/useStackInvaders.utils.ts`

```ts
import type { GameEvent, GameState, Point } from './game.types';
import type { GameUi } from './useStackInvaders.types';

export function initialUi(round = 0): GameUi {
  return { status: 'ready', score: 0, hull: 100, unlocked: [], round };
}

/** Engine 'won' is shown later, after the last name lands in the list. */
export function applyEvents(ui: GameUi, state: GameState, events: readonly GameEvent[]): GameUi {
  if (events.length === 0) {
    return ui;
  }
  const status = state.status === 'won' ? 'playing' : state.status;

  return { ...ui, status, score: state.score, hull: state.hull };
}

export function toArenaPoint(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): Point {
  return { x: ((clientX - rect.left) / rect.width) * 100, y: ((clientY - rect.top) / rect.height) * 100 };
}

/** Per-frame DOM write; no React render. */
export function writeFrame(
  state: GameState,
  bugEls: ReadonlyMap<string, HTMLElement>,
  laserEls: readonly (HTMLElement | null)[],
): void {
  for (const bug of state.bugs) {
    const el = bugEls.get(bug.id);
    if (!el) {
      continue;
    }
    el.style.left = `${bug.x}%`;
    el.style.top = `${bug.y}%`;
    el.toggleAttribute('data-dead', !bug.alive);
  }
  laserEls.forEach((el, index) => {
    if (!el) {
      return;
    }
    const laser = state.lasers[index];
    el.hidden = !laser;
    if (laser) {
      el.style.left = `${laser.x}%`;
      el.style.top = `${laser.y}%`;
      el.style.transform = `translate(-50%, -50%) rotate(${laser.angleDeg}deg)`;
    }
  });
}

export function setPips(el: HTMLElement, hp: number): void {
  el.querySelectorAll('[data-pip]').forEach((pip, index) => {
    pip.toggleAttribute('data-off', index >= hp);
  });
}

/** Sets a data attribute for `ms`, restarting it if it is already on (so CSS animations replay). */
export function flash(el: HTMLElement, attr: string, ms: number): void {
  el.removeAttribute(attr);
  void el.offsetWidth;
  el.setAttribute(attr, '');
  window.setTimeout(() => {
    el.removeAttribute(attr);
  }, ms);
}
```

- [ ] **Step 4: Run, expect PASS**, then lint + typecheck.

---

### Task 6: Static pieces — sprites, ship, side streams, HUD, lists, CSS

**Files:**
- Create: `stackSprites.ts`, `sideStreams.utils.ts`, `sideStreams.utils.test.ts`, `stackInvaders.css`, `HovercraftShip.tsx`, `SideStreams.tsx`, `HullBar.tsx`, `StackSummary.tsx`, `UnlockedStack.tsx`, `StackBug.tsx`, `StackPieces.test.tsx` (all in `src/features/stackInvaders/`)
- Modify: `src/config/breakpoints.config.ts` (add `COARSE_POINTER_QUERY`)

**Interfaces:**
- Consumes: Tasks 1–5; `MATRIX_RAIN.glyphs` from `@/config/matrixRain.config`; `cn` from `@/lib/utils`.
- Produces:
  - `STACK_SPRITES: Record<StackSprite, string>`
  - `buildStreams(count: number, random: Random): Stream[]`; `Stream { text; head; durationS; delayS; opacity }` lives in `useStackInvaders.types.ts`
  - `<HovercraftShip className? />`, `<SideStreams side="left" | "right" />`, `<HullBar hull={number} />`, `<StackSummary items={readonly StackItem[]} />`, `<UnlockedStack unlocked={readonly string[]} total={number} endRef={Ref<HTMLSpanElement>} />`, `<StackBug item={StackItem} maxHp={number} bugRef={(el: HTMLDivElement | null) => void} />`
  - `COARSE_POINTER_QUERY = '(pointer: coarse)'`

- [ ] **Step 1: Failing tests** — `src/features/stackInvaders/sideStreams.utils.test.ts`

```ts
import { describe, expect, it } from 'vitest';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { createSeededRandom } from '@/utils/random.utils';
import { buildStreams } from './sideStreams.utils';

describe('buildStreams', () => {
  it('builds columns of the configured length with a timing in range', () => {
    const streams = buildStreams(4, createSeededRandom(1));
    const { length, durationS } = STACK_INVADERS.streams;
    expect(streams).toHaveLength(4);
    for (const stream of streams) {
      expect([...stream.text]).toHaveLength(length);
      expect([...stream.head]).toHaveLength(1);
      expect(stream.durationS).toBeGreaterThanOrEqual(durationS[0]);
      expect(stream.durationS).toBeLessThanOrEqual(durationS[1]);
    }
  });

  it('keeps the outer column bright', () => {
    expect(buildStreams(4, createSeededRandom(2))[0]?.opacity).toBe(1);
  });
});
```

`src/features/stackInvaders/StackPieces.test.tsx`

```tsx
import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { stack } from '@/content/stack';
import { HullBar } from './HullBar';
import { StackSummary } from './StackSummary';
import { UnlockedStack } from './UnlockedStack';

describe('HullBar', () => {
  it('shows the percentage and the level', () => {
    render(<HullBar hull={34} />);
    expect(screen.getByText('34%')).toBeInTheDocument();
    expect(screen.getByRole('meter', { name: 'Hull' })).toHaveAttribute('data-level', 'warn');
  });
});

describe('StackSummary', () => {
  it('lists every tech under its category', () => {
    render(<StackSummary items={stack} />);
    expect(screen.getByText('languages')).toBeInTheDocument();
    expect(screen.getByText('agile-scrum')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(stack.length);
  });
});

describe('UnlockedStack', () => {
  it('lists unlocked techs, marks the newest and counts them', () => {
    render(<UnlockedStack unlocked={['React', 'Kafka']} total={22} endRef={createRef()} />);
    expect(screen.getByText('2/22')).toBeInTheDocument();
    expect(screen.getByText('kafka')).toHaveAttribute('data-new');
    expect(screen.getByText('react')).not.toHaveAttribute('data-new');
  });
});
```

- [ ] **Step 2: Run, expect FAIL.**

- [ ] **Step 3: Breakpoint** — append to `src/config/breakpoints.config.ts`:

```ts
/** Touch screens: bigger laser hit radius. */
export const COARSE_POINTER_QUERY = '(pointer: coarse)';
```

- [ ] **Step 4: Sprites + streams** — `src/features/stackInvaders/stackSprites.ts`

```ts
import a from '@/assets/stack-invaders/bug-a.png';
import b from '@/assets/stack-invaders/bug-b.png';
import type { StackSprite } from '@/types/stack.types';

export const STACK_SPRITES: Record<StackSprite, string> = { a, b };
```

Add to `useStackInvaders.types.ts`:

```ts
/** One falling katakana column at the side of the arena. */
export interface Stream {
  text: string;
  head: string;
  durationS: number;
  delayS: number;
  opacity: number;
}
```

`src/features/stackInvaders/sideStreams.utils.ts`

```ts
import { MATRIX_RAIN } from '@/config/matrixRain.config';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import type { Random } from '@/types/random.types';
import { between, randomGlyph } from '@/utils/random.utils';
import type { Stream } from './useStackInvaders.types';

/** The first column (outer edge) is full brightness; the rest fade inwards at random. */
export function buildStreams(count: number, random: Random): Stream[] {
  const glyphs = [...MATRIX_RAIN.glyphs];
  const { length, durationS, delayS } = STACK_INVADERS.streams;

  return Array.from({ length: count }, (_, index) => ({
    text: Array.from({ length }, () => randomGlyph(glyphs, random)).join(''),
    head: randomGlyph(glyphs, random),
    durationS: between(durationS, random),
    delayS: between(delayS, random),
    opacity: index === 0 ? 1 : 0.35 + random() * 0.4,
  }));
}
```

- [ ] **Step 5: CSS** — `src/features/stackInvaders/stackInvaders.css`

```css
/* Keyframes for the Stack Invaders section. Only runs when the game runs (reduced motion never mounts it). */
@keyframes si-fall {
  from { transform: translateY(-100%); }
  to { transform: translateY(100%); }
}
@keyframes si-glitch {
  0% { transform: translate(0) rotate(180deg); }
  50% { transform: translate(3px, -1px) rotate(180deg); }
  100% { transform: translate(-3px, 1px) rotate(180deg); }
}
@keyframes si-shake {
  25% { transform: translate(-4px, 2px); }
  50% { transform: translate(4px, -2px); }
  75% { transform: translate(-2px, 1px); }
}
@keyframes si-drip {
  from { transform: translateY(-6px); opacity: 1; }
  to { transform: translateY(36px); opacity: 0; }
}
@keyframes si-pulse {
  50% { opacity: 0.65; }
}
.si-stream { animation: si-fall linear infinite; mask-image: linear-gradient(transparent, #000 85%); }
/* Set by the game loop: data-hit on a bug for 200 ms, data-shake on the arena for 300 ms. !important beats the inline muted-color filter. */
[data-hit] > .si-bug-body {
  background: #fff;
  animation: si-glitch 0.2s steps(2) 1;
  filter: drop-shadow(3px 0 0 #f0f) drop-shadow(-3px 0 0 #0ff) !important;
}
[data-shake] { animation: si-shake 0.3s; }
/* Red flash over the arena on a ship hit. */
@keyframes si-flash {
  from { opacity: 1; }
  to { opacity: 0; }
}
[data-shake]::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: rgb(255 0 0 / 0.27);
  animation: si-flash 0.3s forwards;
}
.si-drip { animation: si-drip 0.8s ease-in forwards; }
.si-pulse { animation: si-pulse 1.2s ease-in-out infinite; }
```

- [ ] **Step 6: Components**

`src/features/stackInvaders/HovercraftShip.tsx` (V4 from the spec)

```tsx
import { cn } from '@/lib/utils';

interface HovercraftShipProps {
  className?: string;
}

export const HovercraftShip = ({ className }: HovercraftShipProps) => {
  return (
    <svg viewBox="0 0 100 124" aria-hidden="true" className={cn('block w-full', className)}>
      <path
        d="M38 46 L18 40 M62 46 L82 40 M38 58 L14 58 M62 58 L86 58 M40 70 L20 76 M60 70 L80 76"
        stroke="#7d9188"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <rect x="24" y="26" width="52" height="6" rx="2" fill="#3d4a44" />
      <rect x="24" y="90" width="52" height="6" rx="2" fill="#3d4a44" />
      <path d="M50 4 C60 14 66 30 66 60 L64 110 H36 L34 60 C34 30 40 14 50 4 Z" fill="#6a7670" />
      <path d="M50 4 C60 14 66 30 66 60 L64 110 H50 Z" fill="#525d58" />
      <rect x="42" y="46" width="16" height="2" fill="#2b3a33" />
      <rect x="42" y="64" width="16" height="2" fill="#2b3a33" />
      <rect x="42" y="82" width="16" height="2" fill="#2b3a33" />
      <rect x="46" y="18" width="8" height="14" rx="3" fill="#20c850" />
      <rect x="47" y="19" width="2" height="8" fill="#b8ffc8" />
      {[
        [24, 29, 8],
        [76, 29, 8],
        [22, 93, 8],
        [78, 93, 8],
        [22, 112, 7],
        [78, 112, 7],
      ].map(([cx = 0, cy = 0, r = 0]) => (
        <g key={`${cx}-${cy}`} className="si-pulse">
          <circle cx={cx} cy={cy} r={r} fill="#2b3a33" stroke="#7fd6e8" strokeWidth="3" />
          <circle cx={cx} cy={cy} r={r * 0.35} fill="#7fd6e8" />
        </g>
      ))}
    </svg>
  );
};
```

`src/features/stackInvaders/SideStreams.tsx`

```tsx
import { useState } from 'react';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { cn } from '@/lib/utils';
import { buildStreams } from './sideStreams.utils';

interface SideStreamsProps {
  side: 'left' | 'right';
}

export const SideStreams = ({ side }: SideStreamsProps) => {
  const [streams] = useState(() => buildStreams(STACK_INVADERS.streams.perSide, Math.random));

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-y-0 flex w-8 gap-0.5 overflow-hidden md:w-16',
        side === 'left' ? 'left-0' : 'right-0 flex-row-reverse',
      )}
    >
      {streams.map((stream, index) => (
        <div
          key={index}
          className="si-stream w-3.5 text-center text-[13px] leading-[14px] break-all text-[#00ff41] [text-shadow:0_0_6px_#00ff41]"
          style={{ animationDuration: `${stream.durationS}s`, animationDelay: `-${stream.delayS}s`, opacity: stream.opacity }}
        >
          {stream.text}
          <b className="block font-normal text-white [text-shadow:0_0_10px_#fff]">{stream.head}</b>
        </div>
      ))}
    </div>
  );
};
```

`src/features/stackInvaders/HullBar.tsx`

```tsx
import { cn } from '@/lib/utils';
import { hullLevel } from './hud.utils';

interface HullBarProps {
  hull: number;
}

export const HullBar = ({ hull }: HullBarProps) => {
  const level = hullLevel(hull);

  return (
    <span className="flex items-center gap-2 text-xs text-[#8a9]">
      HULL
      <span
        role="meter"
        aria-label="Hull"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={hull}
        data-level={level}
        className="h-2 w-20 border border-[#2a3a2a] bg-[#0b120b] md:w-30"
      >
        <i
          className={cn(
            'block h-full transition-[width,background-color] duration-300',
            level === 'ok' && 'bg-[#00ff41] shadow-[0_0_6px_#00ff41]',
            level === 'warn' && 'bg-[#ff9f1a] shadow-[0_0_6px_#ff9f1a]',
            level === 'danger' && 'bg-[#ff2a2a] shadow-[0_0_6px_#ff2a2a]',
          )}
          style={{ width: `${hull}%` }}
        />
      </span>
      <span>{hull}%</span>
    </span>
  );
};
```

`src/features/stackInvaders/StackSummary.tsx`

```tsx
import { STACK_CATEGORY_COLORS } from '@/config/stackInvaders.config';
import type { StackItem } from '@/types/stack.types';
import { groupByCategory } from './stack.utils';

interface StackSummaryProps {
  items: readonly StackItem[];
}

export const StackSummary = ({ items }: StackSummaryProps) => {
  return (
    <div className="font-terminal flex w-full max-w-md flex-col gap-1 text-left text-base">
      <p className="text-[#8a9]">$ stack --all</p>
      {groupByCategory(items).map((group) => (
        <div key={group.category} className="grid grid-cols-[5.5rem_1fr] items-start gap-1">
          <span style={{ color: STACK_CATEGORY_COLORS[group.category] }}>{group.category}</span>
          <ul className="flex flex-wrap gap-1">
            {group.items.map((item) => (
              <li
                key={item.name}
                className="border bg-black/60 px-1.5 leading-tight"
                style={{ color: STACK_CATEGORY_COLORS[group.category], borderColor: STACK_CATEGORY_COLORS[group.category] }}
              >
                {item.name.toLowerCase().replace(' ', '-')}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};
```

`src/features/stackInvaders/UnlockedStack.tsx`

```tsx
import type { Ref } from 'react';
import { categoryColor } from './stack.utils';

interface UnlockedStackProps {
  unlocked: readonly string[];
  total: number;
  /** Where the next flying name pill lands. */
  endRef: Ref<HTMLSpanElement>;
}

/** Phones: one row that scrolls sideways (newest kept in view). Desktop: wraps, max 3 rows. */
export const UnlockedStack = ({ unlocked, total, endRef }: UnlockedStackProps) => {
  return (
    <div className="font-terminal w-full border border-[#1c2a1c] bg-[#020402] px-2.5 py-2 text-[#00ff41]">
      <p className="flex justify-between text-base">
        <span>
          <span className="text-[#8a9]">$</span> stack --unlocked <span aria-hidden="true" className="terminal-cursor">▌</span>
        </span>
        <span className="text-[#8a9]">
          {unlocked.length}/{total}
        </span>
      </p>
      <ul
        aria-live="polite"
        aria-label="Unlocked stack"
        className="mt-1 flex gap-1.5 overflow-x-auto pb-1 max-md:flex-nowrap md:max-h-[5.25rem] md:flex-wrap md:overflow-y-auto"
      >
        {unlocked.map((name, index) => {
          const color = categoryColor(name);
          const newest = index === unlocked.length - 1;

          return (
            <li
              key={name}
              data-new={newest ? '' : undefined}
              className="shrink-0 border px-2 text-lg leading-tight"
              style={{ borderColor: color, color: newest ? '#000' : color, background: newest ? color : undefined }}
              ref={newest ? (el) => el?.scrollIntoView?.({ block: 'nearest', inline: 'end' }) : undefined}
            >
              {name.toLowerCase()}
            </li>
          );
        })}
        <span ref={endRef} aria-hidden="true" className="w-px shrink-0" />
      </ul>
    </div>
  );
};
```

`src/features/stackInvaders/StackBug.tsx`

```tsx
import type { CSSProperties } from 'react';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import type { StackItem } from '@/types/stack.types';
import { STACK_SPRITES } from './stackSprites';

interface StackBugProps {
  item: StackItem;
  maxHp: number;
  bugRef: (el: HTMLDivElement | null) => void;
}

/** Positioned every frame by the game loop (left/top %). `data-hit` / `data-dead` are toggled by the loop too. */
export const StackBug = ({ item, maxHp, bugRef }: StackBugProps) => {
  const mask = `url(${STACK_SPRITES[item.sprite]}) center / contain no-repeat`;

  return (
    <div
      ref={bugRef}
      aria-hidden="true"
      className="absolute size-9 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200 data-dead:opacity-0"
      style={{ '--bug': item.color, left: '-50%', top: '-50%' } as CSSProperties}
    >
      <div
        className="si-bug-body absolute inset-0 rotate-180 bg-(--bug)"
        style={{ mask, WebkitMask: mask, filter: STACK_INVADERS.bugFilter }}
      />
      <span className="absolute top-[53%] left-1/2 -translate-1/2 rounded-md border border-(--bug) bg-black/80 px-0.5 text-[7.5px] whitespace-nowrap text-white">
        {item.label}
      </span>
      <span className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 gap-0.5">
        {Array.from({ length: maxHp }, (_, index) => (
          <i key={index} data-pip="" className="h-0.5 w-1.5 bg-(--bug) data-off:bg-neutral-700" />
        ))}
      </span>
    </div>
  );
};
```

- [ ] **Step 7: Run, expect PASS** — `pnpm vitest run src/features/stackInvaders && pnpm lint && pnpm typecheck`.

---

### Task 7: The hook — `useStackInvaders`

**Files:**
- Create: `src/features/stackInvaders/useStackInvaders.ts`
- Test: covered by component tests in Task 8 (the parts with logic are already unit tested in Tasks 4–5).

**Interfaces:**
- Consumes: everything above; `useInView`, `useMediaQuery`, `COARSE_POINTER_QUERY`, `stack`.
- Produces:

```ts
function useStackInvaders(sectionRef: RefObject<HTMLElement | null>): {
  ui: GameUi;
  bugs: readonly Bug[];            // initial bugs for this round (for rendering keys/maxHp)
  bursts: readonly Burst[];
  arenaRef: RefObject<HTMLButtonElement | null>;
  listEndRef: RefObject<HTMLSpanElement | null>;
  bugRef: (id: string) => (el: HTMLDivElement | null) => void;
  laserRef: (index: number) => (el: HTMLDivElement | null) => void;
  start: () => void;     // ready/paused → playing
  restart: () => void;   // fresh game, straight to playing
  fire: (event: React.MouseEvent<HTMLButtonElement>) => void;
  removeBurst: (id: string) => void;
}
```

- [ ] **Step 1: Implement**

```ts
import { useEffect, useRef, useState, type MouseEvent, type RefObject } from 'react';
import { COARSE_POINTER_QUERY } from '@/config/breakpoints.config';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { stack } from '@/content/stack';
import { useInView } from '@/hooks/useInView';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { GameEvent, GameState } from './game.types';
import { createGame, fireLaser, pauseGame, startGame, stepGame } from './game.utils';
import { categoryColor } from './stack.utils';
import { useGameLoop } from './useGameLoop';
import type { Burst, GameUi } from './useStackInvaders.types';
import { applyEvents, flash, initialUi, setPips, toArenaPoint, writeFrame } from './useStackInvaders.utils';

export function useStackInvaders(sectionRef: RefObject<HTMLElement | null>) {
  const inView = useInView(sectionRef);
  const coarse = useMediaQuery(COARSE_POINTER_QUERY);
  const [game, setGame] = useState<GameState>(() => createGame(stack, Math.random));
  const stateRef = useRef(game);
  const [ui, setUi] = useState<GameUi>(() => initialUi());
  const [bursts, setBursts] = useState<Burst[]>([]);
  const arenaRef = useRef<HTMLButtonElement>(null);
  const listEndRef = useRef<HTMLSpanElement>(null);
  const bugEls = useRef(new Map<string, HTMLElement>());
  const laserEls = useRef<(HTMLElement | null)[]>([]);
  const timers = useRef(new Set<number>());

  // Plain functions: useGameLoop always calls the latest onFrame, so nothing here goes stale.
  function later(fn: () => void, ms: number): void {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
  }

  function handleEvents(state: GameState, events: readonly GameEvent[]): void {
    for (const event of events) {
      handleEvent(event, state);
    }
    setUi((current) => applyEvents(current, state, events));
  }

  function handleEvent(event: GameEvent, state: GameState): void {
    const el = 'bugId' in event ? bugEls.current.get(event.bugId) : undefined;
    if (event.type === 'hit' && el && event.hp > 0) {
      setPips(el, event.hp);
      flash(el, 'data-hit', STACK_INVADERS.hitFlashMs);
    }
    if (event.type === 'kill' && el) {
      addBurst(event.name, el);
      later(() => {
        setUi((current) => ({ ...current, unlocked: [...current.unlocked, event.name] }));
      }, STACK_INVADERS.flyMs);
    }
    if (event.type === 'shipHit' && el && arenaRef.current) {
      setPips(el, state.bugs.find((bug) => bug.id === event.bugId)?.maxHp ?? 0);
      flash(arenaRef.current, 'data-shake', 300);
    }
    if (event.type === 'won') {
      later(() => {
        setUi((current) => ({ ...current, status: 'won' }));
      }, STACK_INVADERS.flyMs + 100);
    }
  }

  function addBurst(name: string, el: HTMLElement): void {
    const bug = stateRef.current.bugs.find((item) => item.id === name);
    const label = el.querySelector('span')?.getBoundingClientRect();
    setBursts((current) => [
      ...current,
      {
        id: `${name}:${Date.now()}`,
        name,
        color: categoryColor(name),
        x: bug?.x ?? 50,
        y: bug?.y ?? 50,
        from: label ? { left: label.left, top: label.top } : null,
      },
    ]);
  }

  useGameLoop(ui.status === 'playing', (dtMs) => {
    const arena = arenaRef.current?.getBoundingClientRect();
    if (!arena) {
      return;
    }
    const radius = coarse ? STACK_INVADERS.hitRadiusPx.touch : STACK_INVADERS.hitRadiusPx.mouse;
    const { state, events } = stepGame(stateRef.current, dtMs, arena, radius);
    stateRef.current = state;
    writeFrame(state, bugEls.current, laserEls.current);
    if (events.length > 0) {
      handleEvents(state, events);
    }
  });

  // Off screen or tab hidden → pause. Coming back stays paused until a tap.
  useEffect(() => {
    const pause = () => {
      if (stateRef.current.status === 'playing') {
        stateRef.current = pauseGame(stateRef.current);
        setUi((current) => ({ ...current, status: 'paused' }));
      }
    };
    if (!inView) {
      pause();
    }
    const onVisibility = () => {
      if (document.hidden) {
        pause();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [inView]);

  useEffect(() => {
    const pending = timers.current;

    return () => {
      pending.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const start = () => {
    stateRef.current = startGame(stateRef.current);
    setUi((current) => ({ ...current, status: 'playing' }));
  };

  const restart = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current.clear();
    const fresh = startGame(createGame(stack, Math.random));
    stateRef.current = fresh;
    bugEls.current.clear();
    setGame(fresh);
    setBursts([]);
    setUi((current) => ({ ...initialUi(current.round + 1), status: 'playing' }));
  };

  const fire = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    // Keyboard "click" (Enter/Space) has detail 0 and no pointer position: fire straight up.
    const target =
      event.detail === 0 ? { x: STACK_INVADERS.ship.xPct, y: 0 } : toArenaPoint(event.clientX, event.clientY, rect);
    stateRef.current = fireLaser(stateRef.current, target, rect, performance.now());
  };

  return {
    ui,
    bugs: game.bugs,
    bursts,
    arenaRef,
    listEndRef,
    bugRef: (id: string) => (el: HTMLDivElement | null) => {
      if (el) {
        bugEls.current.set(id, el);
      }
    },
    laserRef: (index: number) => (el: HTMLDivElement | null) => {
      laserEls.current[index] = el;
    },
    start,
    restart,
    fire,
    removeBurst: (id: string) => {
      setBursts((current) => current.filter((burst) => burst.id !== id));
    },
  };
}
```

This file lands near 200 lines. If Prettier pushes it over, move `later`, `handleEvents`, `handleEvent` and `addBurst` into `useGameEvents.ts` (a hook taking `{ bugEls, arenaRef, stateRef, setUi, setBursts }` and returning `{ handleEvents, clearTimers }`).

- [ ] **Step 2:** `pnpm lint && pnpm typecheck`. Fix names/types until clean (tests for this hook come in Task 8).

---

### Task 8: Arena, burst, overlays, section, mount

**Files:**
- Create: `KillBurst.tsx`, `GameOverlay.tsx`, `GameOverlay.styles.ts`, `GameArena.tsx`, `StackInvadersSection.tsx`, `StackInvadersSection.test.tsx`, `GameOverlay.test.tsx` (in `src/features/stackInvaders/`)
- Modify: `src/consts/sections.consts.ts`, `src/pages/HomePage.tsx`

**Interfaces:**
- Consumes: Task 6 components, Task 7 hook.
- Produces: `SECTION_IDS.stackInvaders = 'stack-invaders'`; `<StackInvadersSection />`.

- [ ] **Step 1: Failing tests** — `src/features/stackInvaders/GameOverlay.test.tsx`

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GameOverlay } from './GameOverlay';

const base = { score: 2300, unlockedCount: 5, total: 22, onStart: vi.fn(), onRestart: vi.fn() };

describe('GameOverlay', () => {
  it('ready: wake up, click starts', () => {
    const onStart = vi.fn();
    render(<GameOverlay {...base} status="ready" onStart={onStart} />);
    fireEvent.click(screen.getByRole('button', { name: /wake up, neo/i }));
    expect(onStart).toHaveBeenCalled();
  });

  it('paused: tap to resume', () => {
    const onStart = vi.fn();
    render(<GameOverlay {...base} status="paused" onStart={onStart} />);
    fireEvent.click(screen.getByRole('button', { name: /tap to resume/i }));
    expect(onStart).toHaveBeenCalled();
  });

  it('failed: system failure, score, rabbit restarts', () => {
    const onRestart = vi.fn();
    render(<GameOverlay {...base} status="failed" onRestart={onRestart} />);
    expect(screen.getByText('SYSTEM FAILURE')).toBeInTheDocument();
    expect(screen.getByText(/002300 · 5 of 22 unlocked/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /follow the white rabbit/i }));
    expect(onRestart).toHaveBeenCalled();
  });

  it('won: there is no bug, full stack, rabbit restarts', () => {
    render(<GameOverlay {...base} status="won" />);
    expect(screen.getByText('THERE IS NO BUG')).toBeInTheDocument();
    expect(screen.getByText('$ stack --all')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /down the rabbit hole again/i })).toBeInTheDocument();
  });

  it('playing: nothing', () => {
    const { container } = render(<GameOverlay {...base} status="playing" />);
    expect(container).toBeEmptyDOMElement();
  });
});
```

`src/features/stackInvaders/StackInvadersSection.test.tsx`

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { stack } from '@/content/stack';
import { mockMatchMedia } from '@/test/matchMedia';
import { StackInvadersSection } from './StackInvadersSection';

describe('StackInvadersSection', () => {
  it('reduced motion: no game, the grouped stack instead', () => {
    render(<StackInvadersSection />);
    expect(screen.getByText("Motion is off. Here's the stack.")).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(stack.length);
    expect(screen.queryByRole('button', { name: /fire/i })).not.toBeInTheDocument();
  });

  describe('with motion', () => {
    beforeEach(() => {
      mockMatchMedia([]);
      // The loop is not under test here; keep it from running.
      vi.stubGlobal('requestAnimationFrame', vi.fn(() => 1));
      vi.stubGlobal('cancelAnimationFrame', vi.fn());
    });

    it('shows the title, the start overlay and an empty list', () => {
      render(<StackInvadersSection />);
      expect(screen.getByRole('heading', { name: 'EXTERMINATE THE STACK BUGS' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /wake up, neo/i })).toBeInTheDocument();
      expect(screen.getByText('0/22')).toBeInTheDocument();
    });

    it('starting removes the overlay and enables the arena', () => {
      render(<StackInvadersSection />);
      fireEvent.click(screen.getByRole('button', { name: /wake up, neo/i }));
      expect(screen.queryByRole('button', { name: /wake up, neo/i })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: /fire/i })).toBeEnabled();
    });
  });
});
```

- [ ] **Step 2: Run, expect FAIL.**

- [ ] **Step 3: Implement** — `src/features/stackInvaders/KillBurst.tsx`

```tsx
import { useEffect, useLayoutEffect, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { MATRIX_RAIN } from '@/config/matrixRain.config';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { randomGlyph } from '@/utils/random.utils';
import type { Burst } from './useStackInvaders.types';

interface KillBurstProps {
  burst: Burst;
  targetRef: RefObject<HTMLSpanElement | null>;
  onDone: (id: string) => void;
}

/** Katakana drip at the dead bug + its name pill flying into the list, in the tech's category color. The pill is portalled to body so a shaking (transformed) or blurred arena can't offset it. */
export const KillBurst = ({ burst, targetRef, onDone }: KillBurstProps) => {
  const [columns] = useState(() => {
    const glyphs = [...MATRIX_RAIN.glyphs];

    return Array.from({ length: STACK_INVADERS.burstColumns }, () =>
      Array.from({ length: STACK_INVADERS.burstGlyphs }, () => randomGlyph(glyphs)).join(''),
    );
  });
  const [pill, setPill] = useState(burst.from);

  useLayoutEffect(() => {
    const target = targetRef.current?.getBoundingClientRect();
    if (!target) {
      return undefined;
    }
    const id = requestAnimationFrame(() => {
      setPill({ left: target.left, top: target.top });
    });

    return () => {
      cancelAnimationFrame(id);
    };
  }, [targetRef]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      onDone(burst.id);
    }, STACK_INVADERS.burstMs);

    return () => {
      window.clearTimeout(id);
    };
  }, [burst.id, onDone]);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute flex -translate-1/2 gap-0.5"
        style={{ left: `${burst.x}%`, top: `${burst.y}%`, color: burst.color }}
      >
        {columns.map((text, index) => (
          <span
            key={index}
            className="si-drip w-2.5 text-center text-[11px] leading-[11px] break-all"
            style={{ animationDelay: `${index * 60}ms`, textShadow: `0 0 6px ${burst.color}` }}
          >
            {text}
          </span>
        ))}
      </div>
      {pill &&
        createPortal(
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-50 rounded-lg px-1.5 text-xs text-black transition-[left,top] duration-[550ms] ease-[cubic-bezier(.5,0,.2,1)]"
          style={{ left: pill.left, top: pill.top, background: burst.color, boxShadow: `0 0 10px ${burst.color}` }}
        >
          {burst.name}
        </div>,
          document.body,
        )}
    </>
  );
};
```

`src/features/stackInvaders/GameOverlay.tsx`

```tsx
import { Rabbit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { stack } from '@/content/stack';
import type { GameStatus } from './game.types';
import { formatScore } from './hud.utils';
import { RABBIT_BUTTON_CLASS } from './GameOverlay.styles';
import { StackSummary } from './StackSummary';

interface GameOverlayProps {
  status: GameStatus;
  score: number;
  unlockedCount: number;
  total: number;
  onStart: () => void;
  onRestart: () => void;
}

export const GameOverlay = ({ status, score, unlockedCount, total, onStart, onRestart }: GameOverlayProps) => {
  if (status === 'playing') {
    return null;
  }
  if (status === 'ready' || status === 'paused') {
    const ready = status === 'ready';

    return (
      <Button
        type="button"
        variant="ghost"
        size="none"
        onClick={onStart}
        className="absolute inset-0 z-10 flex-col gap-3 rounded-none bg-black/70 whitespace-normal hover:bg-black/70"
      >
        <span className="font-terminal text-3xl text-[#00ff41] [text-shadow:0_0_10px_#00ff41]">
          {ready ? 'Wake up, Neo…' : 'Paused'}
        </span>
        <span className="text-sm text-neutral-200">
          {ready ? 'The bugs have you. Click anywhere to fire.' : 'Tap to resume'}
        </span>
      </Button>
    );
  }
  const failed = status === 'failed';

  return (
    <div
      className={
        failed
          ? 'absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 overflow-y-auto bg-[radial-gradient(circle,#3a000088,#000c_70%)] p-4 text-center'
          : 'absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 overflow-y-auto bg-[radial-gradient(circle,#00300088,#000c_70%)] p-4 text-center'
      }
    >
      <p
        className={
          failed
            ? 'font-mono text-3xl font-bold tracking-widest text-[#ff2a2a] [text-shadow:0_0_12px_#ff2a2a,3px_0_#0ff8] md:text-4xl'
            : 'font-mono text-3xl font-bold tracking-widest text-[#00ff41] [text-shadow:0_0_12px_#00ff41] md:text-4xl'
        }
      >
        {failed ? 'SYSTEM FAILURE' : 'THERE IS NO BUG'}
      </p>
      <p className="text-sm text-neutral-300">
        Score {formatScore(score)} · {failed ? `${unlockedCount} of ${total} unlocked` : 'full stack unlocked'}
      </p>
      <Button type="button" variant="ghost" size="none" onClick={onRestart} className={RABBIT_BUTTON_CLASS}>
        {failed ? 'Follow the white rabbit' : 'Down the rabbit hole again'}
        <Rabbit aria-hidden="true" className="size-6" />
      </Button>
      {!failed && <StackSummary items={stack} />}
    </div>
  );
};
```

`src/features/stackInvaders/GameOverlay.styles.ts`

```ts
export const RABBIT_BUTTON_CLASS =
  'font-terminal h-auto gap-2.5 rounded-full border border-white bg-white/10 px-4 py-2 text-xl tracking-widest text-white uppercase shadow-[0_0_14px_rgb(255_255_255/0.35)] hover:bg-white/20 hover:text-white';
```

`src/features/stackInvaders/GameArena.tsx`

```tsx
import { Button } from '@/components/ui/button';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { stack } from '@/content/stack';
import type { Bug } from './game.types';
import { HovercraftShip } from './HovercraftShip';
import { KillBurst } from './KillBurst';
import { StackBug } from './StackBug';
import type { useStackInvaders } from './useStackInvaders';

type Game = ReturnType<typeof useStackInvaders>;

interface GameArenaProps {
  game: Game;
}

/** The whole arena is one button: click/tap fires toward the point, Enter/Space fires straight up. */
export const GameArena = ({ game }: GameArenaProps) => {
  const itemOf = (bug: Bug) => stack.find((item) => item.name === bug.name);

  return (
    <Button
      ref={game.arenaRef}
      type="button"
      variant="ghost"
      size="none"
      aria-label="Game arena: click or press Enter to fire"
      disabled={game.ui.status !== 'playing'}
      onClick={game.fire}
      className="relative block size-full cursor-crosshair touch-manipulation overflow-hidden rounded-none border border-[#1c2a1c] p-0 hover:bg-transparent disabled:opacity-100"
    >
      {game.bugs.map((bug) => {
        const item = itemOf(bug);

        return item ? (
          <StackBug key={`${game.ui.round}:${bug.id}`} item={item} maxHp={bug.maxHp} bugRef={game.bugRef(bug.id)} />
        ) : null;
      })}
      {Array.from({ length: STACK_INVADERS.maxLasers }, (_, index) => (
        <div
          key={index}
          ref={game.laserRef(index)}
          hidden
          data-laser=""
          aria-hidden="true"
          className="absolute h-2.5 w-0.5 rounded-[1px] bg-linear-to-b from-[#f00] to-transparent shadow-[0_0_4px_#f00] max-md:h-2"
        />
      ))}
      {game.bursts.map((burst) => (
        <KillBurst key={burst.id} burst={burst} targetRef={game.listEndRef} onDone={game.removeBurst} />
      ))}
      <div className="absolute bottom-1 left-1/2 w-[38px] -translate-x-1/2">
        <HovercraftShip />
      </div>
    </Button>
  );
};
```

`src/features/stackInvaders/StackInvadersSection.tsx`

```tsx
import { useRef } from 'react';
import { SECTION_IDS } from '@/consts/sections.consts';
import { stack } from '@/content/stack';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { GameArena } from './GameArena';
import { GameOverlay } from './GameOverlay';
import { HullBar } from './HullBar';
import { formatScore } from './hud.utils';
import { SideStreams } from './SideStreams';
import { StackSummary } from './StackSummary';
import { UnlockedStack } from './UnlockedStack';
import { useStackInvaders } from './useStackInvaders';
import './stackInvaders.css';

export const StackInvadersSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const game = useStackInvaders(sectionRef);
  const { ui } = game;

  return (
    <section
      ref={sectionRef}
      id={SECTION_IDS.stackInvaders}
      aria-labelledby="stack-invaders-title"
      className="relative flex h-svh min-h-[36rem] flex-col items-center overflow-hidden px-4 pt-4 pb-3"
    >
      {!reducedMotion && <SideStreams side="left" />}
      {!reducedMotion && <SideStreams side="right" />}
      <p className="text-[11px] tracking-[0.3em] text-[#00ff41]/80">NO BUGS IN THE MATRIX</p>
      <h2
        id="stack-invaders-title"
        className="font-terminal text-center text-xl tracking-wider text-[#00ff41] [text-shadow:0_0_10px_#00ff41] md:text-3xl"
      >
        EXTERMINATE THE STACK BUGS
      </h2>
      {reducedMotion ? (
        <div className="mt-6 flex flex-col items-center gap-4">
          <p className="text-sm text-neutral-300">Motion is off. Here&apos;s the stack.</p>
          <StackSummary items={stack} />
        </div>
      ) : (
        <div className="flex w-full max-w-2xl flex-1 flex-col gap-2 px-6 md:px-16">
          <div className="flex justify-between pt-1 text-xs">
            <span className="text-[#00ff41]" aria-live="polite">
              SCORE {formatScore(ui.score)}
            </span>
            <HullBar hull={ui.hull} />
          </div>
          <div className="relative min-h-0 flex-1">
            <div className={ui.status === 'failed' || ui.status === 'won' ? 'size-full blur-sm saturate-50' : 'size-full'}>
              <GameArena game={game} />
            </div>
            <GameOverlay
              status={ui.status}
              score={ui.score}
              unlockedCount={ui.unlocked.length}
              total={stack.length}
              onStart={game.start}
              onRestart={game.restart}
            />
          </div>
          <UnlockedStack unlocked={ui.unlocked} total={stack.length} endRef={game.listEndRef} />
        </div>
      )}
    </section>
  );
};
```

`src/consts/sections.consts.ts`

```ts
export const SECTION_IDS = {
  bulletTime: 'bullet-time',
  stackInvaders: 'stack-invaders',
} as const;
```

`src/pages/HomePage.tsx` — add the import and `<StackInvadersSection />` between `<BulletTimeSection />` and `<JourneySection />`.

- [ ] **Step 2: Run, expect PASS** — `pnpm vitest run src/features/stackInvaders`, then the full `pnpm lint && pnpm typecheck && pnpm test`. Fix any failing existing test that counts sections or headings (e.g. `HomePage` tests).

---

### Task 9: Run it, tune it, e2e, phones

**Files:**
- Create: `e2e/stackInvaders.spec.ts`
- Modify: whatever Step 1 shows is off.

- [ ] **Step 1: Play it** — `pnpm dev`, scroll to the section. Check against the prototype: bugs visible and colored, labels readable, lasers small and red, ship V4 with pulsing rings, katakana drip + flying pill in category color, hull colors, shake, SYSTEM FAILURE blur, THERE IS NO BUG grouped list, pause on scroll-away / tab switch, rabbit restart, click below the ship fires up. Fix what's off.

- [ ] **Step 2: e2e** — `e2e/stackInvaders.spec.ts`

```ts
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test.describe('stack invaders', () => {
  test('sits right after the bullet-time section', async ({ page }) => {
    await page.goto('/');
    const next = page.locator('#bullet-time + section');
    await expect(next).toHaveAttribute('id', 'stack-invaders');
  });

  test('start, click fires a laser', async ({ page }) => {
    await page.goto('/');
    const start = page.getByRole('button', { name: /wake up, neo/i });
    await start.scrollIntoViewIfNeeded();
    await start.click();
    const arena = page.getByRole('button', { name: /fire/i });
    await arena.click({ position: { x: 100, y: 50 } });
    await expect(page.locator('#stack-invaders [data-laser]:not([hidden])')).not.toHaveCount(0);
  });

  test('axe clean on start and after a failed game', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    const start = page.getByRole('button', { name: /wake up, neo/i });
    await start.scrollIntoViewIfNeeded();
    expect((await new AxeBuilder({ page }).include('#stack-invaders').withTags(AXE_TAGS).analyze()).violations).toEqual([]);
    await start.click();
    await page.clock.runFor(120_000);
    await expect(page.getByText('SYSTEM FAILURE')).toBeVisible();
    expect((await new AxeBuilder({ page }).include('#stack-invaders').withTags(AXE_TAGS).analyze()).violations).toEqual([]);
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('shows the static stack, axe clean', async ({ page }) => {
      await page.goto('/');
      await expect(page.getByText("Motion is off. Here's the stack.")).toBeAttached();
      expect((await new AxeBuilder({ page }).include('#stack-invaders').withTags(AXE_TAGS).analyze()).violations).toEqual([]);
    });
  });
});
```

The win screen can't be reached in e2e without killing 22 bugs; it is covered by `GameOverlay.test.tsx`.

- [ ] **Step 3:** `pnpm build && pnpm test:e2e` — all green, including the existing `a11y.spec.ts`, `layout-shift.spec.ts`, `mobile-fit.spec.ts`.

- [ ] **Step 4: Phones** — run the `mobile-check` skill (5 phones, incl. Z Fold 344×882). Look at every screenshot: title on one line, HUD fits, arena has room, tag strip is one row, start overlay text fits. Fix and re-run until clean.

---

### Task 10: Review with Michael, then commit + PR

- [ ] **Step 1:** Show Michael the running section (`pnpm dev` link + the 5 phone screenshots). Wait for his OK. Iterate locally on feedback — no commits until he says it's good.
- [ ] **Step 2:** Check the diff against `CLAUDE.md` and `.claude/rules/`; update rules only if something here would have prevented a real mistake.
- [ ] **Step 3:** `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e`.
- [ ] **Step 4: Commit** (stage by name, never `-A`):

```bash
git add src/assets/stack-invaders src/content/stack.ts src/content/stack.schemas.ts src/content/content.test.ts \
  src/types/stack.types.ts src/config/stackInvaders.config.ts src/config/breakpoints.config.ts \
  src/features/stackInvaders src/consts/sections.consts.ts src/pages/HomePage.tsx e2e/stackInvaders.spec.ts \
  docs/superpowers/plans/2026-12-02-stack-invaders.md
git status --short
git commit -m "feat(stack-invaders): playable stack shooter after the Neo section

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

- [ ] **Step 5: PR**

```bash
git push -u origin feat/stack-invaders
gh pr create --base main --title "feat: stack invaders section" --body "- Playable shooter between bullet time and the journey: kill bugs, unlock the stack
- Pure game rules (unit tested), one rAF loop writing to the DOM, pause off screen, reduced-motion fallback
- .claude: <what changed or no changes needed>
Verified: lint, typecheck, unit, e2e, 5 phones

🤖 Generated with [Claude Code](https://claude.com/claude-code)"
```

Never merge; Michael merges.
