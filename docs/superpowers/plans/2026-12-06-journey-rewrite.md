# Journey Rewrite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Journey comes back as a straight-line zigzag route that runs down the page on every screen. The rabbit that lands in the last seam walks it, visited segments turn into typed `1010…` binary, and stations decode from katakana.

**Architecture:** `buildRoute()` turns hand-tuned station slots into straight segments (pure). One ScrollTrigger on the route scene maps scroll to a y on the route (`y = progress × sceneHeight`, so the rabbit stays at mid-screen). Each frame writes the rabbit, binary digits, dash starts and the title scramble straight to the DOM. React state only changes when the active station or "arrived" flips. The section renders through `SectionShell` with `headingPlacement: section`, because it draws its heading over the route.

**Tech Stack:** React 19, TypeScript strict (`noUncheckedIndexedAccess`), Tailwind 4, GSAP + `@gsap/react` (ScrollTrigger), lucide-react, Vitest + Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-06-journey-rewrite-design.md`

## Global Constraints

- Repo rules in `CLAUDE.md` and `.claude/rules/*` apply to every task:
  - Braces always, a blank line before `return`, no inline logic in `return`.
  - JSX = arrow consts with a block body. Utils and hooks = function declarations.
  - Conditional JSX is a ternary with `null`, never `&&`.
  - No magic strings or numbers: `as const` sets in `.consts.ts`, tuning in `.config.ts`.
  - `.utils.ts` holds functions only (no module-level `const`/`let`).
  - Types go in `.types.ts` (component Props may stay inline). Files ≤ 200 lines, tests ≤ 300.
  - Names: no single letters except `i`, `j`, `x`, `y`, `a`, `b`, `_`.
- **No commits until Michael has seen the result in the browser** (`workflow.md` step 5). Tasks end with a green checkpoint (`pnpm lint && pnpm typecheck && pnpm test`), not a commit. Task 8 commits after approval. Never `git add -A`: stage explicit paths. `src/pages/HomePage.tsx` already has Michael's uncommitted change that turns Journey on. Keep it, and include it in the final commit only with his OK.
- Only theme greens: `matrix` (#1fa84f) for lines, borders and glow, `matrix-bright` (#4ade80, new token) for binary. No `lime-*`, no neon (`#00ff41`) except where the existing `SectionHeading` already uses it.
- Copy: eyebrow `// my journey`, title `DECODE MY CAREER PATH`, ending `wake up, Visitor…`.
- Rabbit art = lucide `Rabbit`, 48px (`FALL.sizePx`), white with glow (`RABBIT_COLORS`), `z-30`, `aria-hidden`.
- The section never gets `isolate` or an opaque background (the rain must show).
- Reduced motion: no ScrollTrigger, no decode or typing, full binary everywhere, rabbit resting at the end, card docked.
- Every design change gets checked on all 5 phones (`mobile-check` skill).

---

## File map

| File | Status | Responsibility |
| --- | --- | --- |
| `src/types/journey.types.ts` | modify | + `StationSlot` |
| `src/config/journey.config.ts` | rewrite | `STATION_LAYOUT`, `ROUTE`, `BINARY`, `ROUTE_DASH`, `DECODE`, `TYPING`, `STATION_CARD`, `JOURNEY_FADE` |
| `src/config/handoff.config.ts` | new | `HANDOFF` line shared by the land seam and Journey |
| `src/config/rabbit.config.ts` | modify | land seam ends at the hand-off line |
| `src/config/sectionShell.config.ts` | modify | + `journey` entry |
| `src/consts/sections.consts.ts` | modify | + journey id and heading |
| `src/consts/journey.consts.ts` | new | `JOURNEY_TEXT` (ending line, card command) |
| `src/components/SectionShell/sectionShell.types.ts` | modify | `eyebrowRabbit` optional |
| `src/components/SectionShell/heading/SectionHeading.tsx` | modify | + optional `titleContent` |
| `src/components/TerminalCursor.tsx` | new | shared blinking block cursor |
| `src/features/bulletTime/terminal/TerminalLine.tsx` | modify | uses `TerminalCursor` |
| `src/index.css` | modify | + `--color-matrix-bright` |
| `src/features/journey/route/*` | new | `buildRoute`, route math, types, consts |
| `src/features/journey/scroll/*` | new | scroll math, DOM frame writes, `useJourneyScroll` |
| `src/features/journey/decode/*` | new | decode/typing utils + hooks, `DecodeText`, `TypedText`, `TunnelTitle`, `TunnelHeading` |
| `src/features/journey/path/*` | new | `RouteLines`, `RouteSegmentLine`, `RouteRabbit`, styles |
| `src/features/journey/station/*` | new (moved) | `Station`, `StationList`, `StationCard`, icons, `formatPeriod`, placement utils |
| `src/features/journey/ending/WakeUpVisitor.tsx` | new | `█ wake up, Visitor…` |
| `src/features/journey/JourneySection.tsx` (+ test, `journey.styles.ts`) | rewrite | wires everything |
| old `src/features/journey/*` files | delete | `buildPath*`, `activeStationIndex*`, `useJourneyTimeline*`, `journeyLayout.types.ts`, `JourneyPath.tsx`, root `Station.tsx`, `StationCard.tsx`, `stationIcons.ts`, `formatPeriod*` |
| `e2e/journey.spec.ts`, `e2e/rabbitHole.spec.ts` | rewrite / modify | route + hand-off in a real browser |
| `CLAUDE.md`, `.claude/rules/react-ui.md` | modify | Journey is live; land seam sits before Journey |

---

### Task 1: Route geometry

**Files:**
- Modify: `src/types/journey.types.ts`
- Rewrite: `src/config/journey.config.ts`
- Create: `src/features/journey/route/route.consts.ts`, `route.types.ts`, `route.utils.ts`, `buildRoute.ts`
- Test: `src/features/journey/route/route.utils.test.ts`, `buildRoute.test.ts`

**Interfaces:**
- Produces:
  - `StationSlot { xRatio: number; gapY: number }` (`@/types/journey.types`)
  - configs `STATION_LAYOUT`, `ROUTE`, `BINARY`, `ROUTE_DASH`, `DECODE`, `TYPING`, `STATION_CARD`, `JOURNEY_FADE`
  - `TEXT_ANCHOR`, `STRAIGHT_DOWN_DEG`, `HALF_TURN_DEG`
  - types `RoutePoint`, `RouteSegment`, `JourneyRoute`, `BuildRouteOptions`, `SegmentTextLayout`, `TextAnchor`
  - `routeWidth(viewportWidth: number): number`
  - `dropFor(gapY: number, dx: number): number`
  - `placeStations(slots: readonly StationSlot[], width: number, start: RoutePoint): RoutePoint[]`
  - `segmentDigits(length: number): number`
  - `toSegment(from: RoutePoint, to: RoutePoint): RouteSegment`
  - `binaryDigits(count: number): string`
  - `segmentTextLayout(segment: RouteSegment): SegmentTextLayout`
  - `pointAlong(segment: RouteSegment, distance: number): RoutePoint`
  - `dashStart(segment: RouteSegment, shown: number): RoutePoint`
  - `buildRoute(options: BuildRouteOptions): JourneyRoute`

The old `journey.config.ts` exports are still imported by old files. Those files are deleted in Task 6, so `typecheck` may fail between Task 1 and Task 6. Run only the new tests until then: `pnpm vitest run src/features/journey/route`.

- [ ] **Step 1: Add the slot type**

Append to `src/types/journey.types.ts`:

```ts
/** Where a station sits on the route: across (0 left → 1 right) and how far below the previous point (px). */
export interface StationSlot {
  xRatio: number;
  gapY: number;
}
```

- [ ] **Step 2: Rewrite the config**

`src/config/journey.config.ts`:

```ts
import type { StationSlot } from '@/types/journey.types';
import { SCROLL_FADE } from './scrollFade.config';

/** Hand-tuned zigzag, one slot per station in `src/content/journey.ts` (same order). */
export const STATION_LAYOUT = [
  { xRatio: 0.25, gapY: 300 },
  { xRatio: 0.75, gapY: 260 },
  { xRatio: 0.2, gapY: 320 },
  { xRatio: 0.65, gapY: 220 },
  { xRatio: 0.3, gapY: 300 },
  { xRatio: 0.8, gapY: 240 },
  { xRatio: 0.35, gapY: 340 },
  { xRatio: 0.6, gapY: 220 },
] as const satisfies readonly StationSlot[];

export const ROUTE = {
  maxWidthPx: 720,
  /** Room kept on each side of the route (px). */
  gutterPx: 16,
  /** No segment is flatter than this (degrees from horizontal), so phones never get near-flat lines. */
  minDropDeg: 25,
  /** Last station → the `wake up` line. */
  endGapY: 160,
  /** Room under the end point for the `wake up` line. */
  endPadPx: 80,
  /** Space under the route so the rabbit can reach the end at mid-screen while Journey is the last section. */
  tailSvh: 50,
  /** Lines and binary stop this far from a node's centre. */
  nodeGapPx: 34,
  decimals: 1,
  /** A station scroll lands this far past the station so it counts as reached (browsers round to whole px). */
  scrollNudgePx: 2,
} as const;

/** Visited segments: `1010…` in VT323. */
export const BINARY = {
  fontPx: 14,
  /** Fixed advance per digit; `textLength` enforces it even with the fallback font. */
  charPx: 7,
  glow: 'drop-shadow(0 0 4px rgb(74 222 128 / 0.6))',
} as const;

/** Unvisited segments: dot, gap, dash, gap. */
export const ROUTE_DASH = '2 6 8 6';

export const DECODE = {
  /** Each tick settles one more character. */
  stepMs: 45,
  /** Title letters scrambled on each side of the rabbit while it tunnels under the title. */
  tunnelRadius: 2,
} as const;

export const TYPING = {
  charMs: 22,
} as const;

/** Active station's terminal card. Docks at the bottom when there's no room beside the node. */
export const STATION_CARD = {
  widthPx: 300,
  /** Gap between the node centre and the card. */
  offsetPx: 56,
} as const;

/**
 * Starts once the section's bottom passes mid-screen. While Journey is the last section that never happens, so
 * the route stays sharp; once a section follows, it fades into it like the others.
 */
export const JOURNEY_FADE = { ...SCROLL_FADE, start: 'bottom 50%', end: 'bottom top' } as const;
```

- [ ] **Step 3: Route consts and types**

`src/features/journey/route/route.consts.ts`:

```ts
/** SVG `text-anchor` values used by the binary text. */
export const TEXT_ANCHOR = { start: 'start', end: 'end' } as const;

/** Segment angle pointing straight down; above it the segment heads left. */
export const STRAIGHT_DOWN_DEG = 90;

export const HALF_TURN_DEG = 180;
```

`src/features/journey/route/route.types.ts`:

```ts
import type { StationSlot } from '@/types/journey.types';
import type { TEXT_ANCHOR } from './route.consts';

export interface RoutePoint {
  x: number;
  y: number;
}

export interface RouteSegment {
  from: RoutePoint;
  to: RoutePoint;
  length: number;
  /** 0 = right, 90 = straight down, 180 = left. Segments always go down. */
  angleDeg: number;
  /** Binary digits that fit between the two nodes. */
  digits: number;
}

/** Straight-line route: start (landing spot) → each station → end (`wake up`). */
export interface JourneyRoute {
  start: RoutePoint;
  points: RoutePoint[];
  end: RoutePoint;
  /** `points.length + 1` segments: segment i ends at station i, the last one ends at `end`. */
  segments: RouteSegment[];
  width: number;
  height: number;
}

export interface BuildRouteOptions {
  slots: readonly StationSlot[];
  viewportWidth: number;
}

export type TextAnchor = (typeof TEXT_ANCHOR)[keyof typeof TEXT_ANCHOR];

/** How a segment's binary sits: turned so it never reads upside down, growing from the segment start. */
export interface SegmentTextLayout {
  rotateDeg: number;
  anchor: TextAnchor;
  dx: number;
}
```

- [ ] **Step 4: Write the failing util tests**

`src/features/journey/route/route.utils.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { BINARY, ROUTE } from '@/config/journey.config';
import { TEXT_ANCHOR } from './route.consts';
import {
  binaryDigits,
  dashStart,
  dropFor,
  pointAlong,
  routeWidth,
  segmentDigits,
  segmentTextLayout,
  toSegment,
} from './route.utils';

describe('routeWidth', () => {
  it('keeps the gutters on a phone', () => {
    expect(routeWidth(344)).toBe(344 - ROUTE.gutterPx * 2);
  });

  it('caps wide screens', () => {
    expect(routeWidth(1920)).toBe(ROUTE.maxWidthPx);
  });
});

describe('dropFor', () => {
  it('keeps the tuned gap when the segment is already steep', () => {
    expect(dropFor(300, 50)).toBe(300);
  });

  it('pushes a wide sideways step down so it stays at least minDropDeg steep', () => {
    const drop = dropFor(10, 400);
    const angle = (Math.atan2(drop, 400) * 180) / Math.PI;

    expect(angle).toBeCloseTo(ROUTE.minDropDeg, 5);
  });
});

describe('segmentDigits', () => {
  it('fits digits between the two node gaps', () => {
    expect(segmentDigits(ROUTE.nodeGapPx * 2 + BINARY.charPx * 10)).toBe(10);
  });

  it('never goes negative on a tiny segment', () => {
    expect(segmentDigits(5)).toBe(0);
  });
});

describe('binaryDigits', () => {
  it('alternates starting with 1', () => {
    expect(binaryDigits(5)).toBe('10101');
  });

  it('is empty for 0', () => {
    expect(binaryDigits(0)).toBe('');
  });
});

describe('segmentTextLayout', () => {
  it('reads along a segment heading right', () => {
    const layout = segmentTextLayout(toSegment({ x: 0, y: 0 }, { x: 100, y: 100 }));

    expect(layout).toEqual({ rotateDeg: 45, anchor: TEXT_ANCHOR.start, dx: ROUTE.nodeGapPx });
  });

  it('turns a left-heading segment so digits are not upside down', () => {
    const layout = segmentTextLayout(toSegment({ x: 100, y: 0 }, { x: 0, y: 100 }));

    expect(layout).toEqual({ rotateDeg: -45, anchor: TEXT_ANCHOR.end, dx: -ROUTE.nodeGapPx });
  });
});

describe('pointAlong / dashStart', () => {
  const segment = toSegment({ x: 0, y: 0 }, { x: 0, y: 400 });

  it('walks the segment from its start', () => {
    expect(pointAlong(segment, 100)).toEqual({ x: 0, y: 100 });
  });

  it('starts the dash at the segment start when nothing is revealed', () => {
    expect(dashStart(segment, 0)).toEqual(segment.from);
  });

  it('starts the dash right after the revealed digits', () => {
    expect(dashStart(segment, 4)).toEqual({ x: 0, y: ROUTE.nodeGapPx + 4 * BINARY.charPx });
  });

  it('hides the dash once every digit shows', () => {
    expect(dashStart(segment, segment.digits)).toEqual(segment.to);
  });
});
```

- [ ] **Step 5: Run to see it fail**

Run: `pnpm vitest run src/features/journey/route/route.utils.test.ts`
Expected: FAIL, `Cannot find module './route.utils'`.

- [ ] **Step 6: Write the utils**

`src/features/journey/route/route.utils.ts`:

```ts
import { BINARY, ROUTE } from '@/config/journey.config';
import type { StationSlot } from '@/types/journey.types';
import { round } from '@/utils/math.utils';
import { HALF_TURN_DEG, STRAIGHT_DOWN_DEG, TEXT_ANCHOR } from './route.consts';
import type { RoutePoint, RouteSegment, SegmentTextLayout } from './route.types';

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / HALF_TURN_DEG;
}

function toDegrees(radians: number): number {
  return (radians * HALF_TURN_DEG) / Math.PI;
}

export function routeWidth(viewportWidth: number): number {
  return Math.max(0, Math.min(ROUTE.maxWidthPx, viewportWidth - ROUTE.gutterPx * 2));
}

/** Vertical gap that keeps a segment at least `minDropDeg` steep. */
export function dropFor(gapY: number, dx: number): number {
  const minDrop = Math.abs(dx) * Math.tan(toRadians(ROUTE.minDropDeg));

  return Math.max(gapY, minDrop);
}

export function placeStations(
  slots: readonly StationSlot[],
  width: number,
  start: RoutePoint,
): RoutePoint[] {
  const points: RoutePoint[] = [];
  let previous = start;
  for (const slot of slots) {
    const x = round(slot.xRatio * width, ROUTE.decimals);
    const y = round(previous.y + dropFor(slot.gapY, x - previous.x), ROUTE.decimals);
    previous = { x, y };
    points.push(previous);
  }

  return points;
}

export function segmentDigits(length: number): number {
  return Math.max(0, Math.floor((length - ROUTE.nodeGapPx * 2) / BINARY.charPx));
}

export function toSegment(from: RoutePoint, to: RoutePoint): RouteSegment {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);

  return {
    from,
    to,
    length: round(length, ROUTE.decimals),
    angleDeg: round(toDegrees(Math.atan2(dy, dx)), ROUTE.decimals),
    digits: segmentDigits(length),
  };
}

/** `1010…` with `count` digits. */
export function binaryDigits(count: number): string {
  return '10'.repeat(Math.ceil(count / 2)).slice(0, count);
}

/** Left-heading segments turn 180° and anchor at the end, so digits read left to right and still grow from `from`. */
export function segmentTextLayout(segment: RouteSegment): SegmentTextLayout {
  if (segment.angleDeg > STRAIGHT_DOWN_DEG) {
    return {
      rotateDeg: segment.angleDeg - HALF_TURN_DEG,
      anchor: TEXT_ANCHOR.end,
      dx: -ROUTE.nodeGapPx,
    };
  }

  return { rotateDeg: segment.angleDeg, anchor: TEXT_ANCHOR.start, dx: ROUTE.nodeGapPx };
}

/** Point `distance` px along the segment from `from`. */
export function pointAlong(segment: RouteSegment, distance: number): RoutePoint {
  const ratio = segment.length === 0 ? 0 : distance / segment.length;

  return {
    x: segment.from.x + (segment.to.x - segment.from.x) * ratio,
    y: segment.from.y + (segment.to.y - segment.from.y) * ratio,
  };
}

/** Where the dim dashed line starts: right after the revealed binary, or gone once it's all binary. */
export function dashStart(segment: RouteSegment, shown: number): RoutePoint {
  if (shown <= 0) {
    return segment.from;
  }
  if (shown >= segment.digits) {
    return segment.to;
  }

  return pointAlong(segment, ROUTE.nodeGapPx + shown * BINARY.charPx);
}
```

- [ ] **Step 7: Run the util tests**

Run: `pnpm vitest run src/features/journey/route/route.utils.test.ts`
Expected: PASS.

- [ ] **Step 8: Write the failing `buildRoute` tests**

`src/features/journey/route/buildRoute.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { ROUTE, STATION_LAYOUT } from '@/config/journey.config';
import { journey } from '@/content/journey';
import { buildRoute } from './buildRoute';
import { routeWidth } from './route.utils';

const WIDTHS = [344, 390, 768, 1440, 2560];

describe('buildRoute', () => {
  it('has one slot per journey station', () => {
    expect(STATION_LAYOUT).toHaveLength(journey.length);
  });

  it('starts at the top centre, where the rabbit lands', () => {
    const route = buildRoute({ slots: STATION_LAYOUT, viewportWidth: 1440 });

    expect(route.start).toEqual({ x: ROUTE.maxWidthPx / 2, y: 0 });
  });

  it('has one point per slot and one more segment, ending at the end point', () => {
    const route = buildRoute({ slots: STATION_LAYOUT, viewportWidth: 1440 });

    expect(route.points).toHaveLength(STATION_LAYOUT.length);
    expect(route.segments).toHaveLength(STATION_LAYOUT.length + 1);
    expect(route.segments.at(-1)?.to).toEqual(route.end);
    expect(route.height).toBe(route.end.y + ROUTE.endPadPx);
  });

  it('chains segments: each starts where the previous one ends', () => {
    const { segments, start } = buildRoute({ slots: STATION_LAYOUT, viewportWidth: 1440 });

    expect(segments[0]?.from).toEqual(start);
    segments.slice(1).forEach((segment, index) => {
      expect(segment.from).toEqual(segments[index]?.to);
    });
  });

  it.each(WIDTHS)('only goes down and never flatter than minDropDeg at %ipx', (viewportWidth) => {
    const { segments, width } = buildRoute({ slots: STATION_LAYOUT, viewportWidth });

    expect(width).toBe(routeWidth(viewportWidth));
    for (const segment of segments) {
      expect(segment.to.y).toBeGreaterThan(segment.from.y);
      expect(segment.angleDeg).toBeGreaterThanOrEqual(ROUTE.minDropDeg - 0.1);
      expect(segment.angleDeg).toBeLessThanOrEqual(180 - ROUTE.minDropDeg + 0.1);
    }
  });

  it('places each station at its xRatio', () => {
    const route = buildRoute({ slots: STATION_LAYOUT, viewportWidth: 1440 });

    route.points.forEach((point, index) => {
      expect(point.x).toBeCloseTo((STATION_LAYOUT[index]?.xRatio ?? 0) * route.width, 0);
    });
  });

  it('gives segments different lengths and angles', () => {
    const { segments } = buildRoute({ slots: STATION_LAYOUT, viewportWidth: 1440 });

    expect(new Set(segments.map((segment) => segment.length)).size).toBeGreaterThan(4);
    expect(new Set(segments.map((segment) => segment.angleDeg)).size).toBeGreaterThan(4);
  });

  it('still has a start → end segment with no stations', () => {
    const route = buildRoute({ slots: [], viewportWidth: 390 });

    expect(route.points).toEqual([]);
    expect(route.segments).toHaveLength(1);
  });
});
```

- [ ] **Step 9: Run to see it fail**

Run: `pnpm vitest run src/features/journey/route/buildRoute.test.ts`
Expected: FAIL, `Cannot find module './buildRoute'`.

- [ ] **Step 10: Write `buildRoute`**

`src/features/journey/route/buildRoute.ts`:

```ts
import { ROUTE } from '@/config/journey.config';
import { round } from '@/utils/math.utils';
import type { BuildRouteOptions, JourneyRoute } from './route.types';
import { dropFor, placeStations, routeWidth, toSegment } from './route.utils';

/** Straight zigzag from the landing spot (top centre) through every station to the `wake up` end. */
export function buildRoute({ slots, viewportWidth }: BuildRouteOptions): JourneyRoute {
  const width = routeWidth(viewportWidth);
  const start = { x: round(width / 2, ROUTE.decimals), y: 0 };
  const points = placeStations(slots, width, start);
  const last = points.at(-1) ?? start;
  const endY = round(last.y + dropFor(ROUTE.endGapY, start.x - last.x), ROUTE.decimals);
  const end = { x: start.x, y: endY };
  const corners = [start, ...points];
  const segments = [...points, end].map((to, index) => toSegment(corners[index] ?? start, to));

  return { start, points, end, segments, width, height: end.y + ROUTE.endPadPx };
}
```

- [ ] **Step 11: Run the route tests**

Run: `pnpm vitest run src/features/journey/route`
Expected: PASS (all route tests).

---

### Task 2: Scroll math and card/label placement

**Files:**
- Create: `src/config/handoff.config.ts`
- Create: `src/features/journey/scroll/journeyScroll.consts.ts`, `journeyScroll.types.ts`, `journeyScroll.utils.ts`
- Create: `src/features/journey/station/station.consts.ts`, `station.types.ts`, `station.utils.ts`
- Create: `src/consts/journey.consts.ts`
- Test: `src/features/journey/scroll/journeyScroll.utils.test.ts`, `src/features/journey/station/station.utils.test.ts`

**Interfaces:**
- Consumes: `JourneyRoute`, `RouteSegment`, `RoutePoint`, `buildRoute`, `ROUTE`, `BINARY`, `STATION_CARD`.
- Produces:
  - `HANDOFF { lineRatio: 0.5; line: '50%'; seamRabbitSelector: string }`
  - `FACING { right: 1, left: -1 }`, `NO_STATION = -1`, `JOURNEY_SELECTORS { binary, dash }`
  - types `Facing`, `RoutePosition`, `RabbitPose`, `TitleBand`
  - `positionAtY(route, y): RoutePosition`
  - `revealedDigits(segment, along): number`
  - `digitsAtY(route, y): number[]`
  - `activeStationAtY(route, y): number` (`NO_STATION` before station 1)
  - `hasArrived(route, y): boolean`
  - `rabbitPose(route, y, band: TitleBand | null): RabbitPose`
  - `tunnelLetter(band: TitleBand, letterCount: number, pose: RabbitPose): number | null`
  - `stationScrollTop(sceneTop: number, point: RoutePoint, viewportHeight: number): number`
  - `CARD_PLACEMENT { left, right, dock }`, `LABEL_SIDE { below, left, right }`, types `CardPlacement`, `LabelSide`
  - `cardPlacement(point, routeWidth, viewportWidth): CardPlacement`
  - `cardPosition(point, placement, routeWidth): CSSProperties`
  - `labelSide(point, routeWidth, isDesktop): LabelSide`
  - `cardCommand(stationId: string): string`
  - `JOURNEY_TEXT { wakeUp: 'wake up, Visitor…'; cardPrompt: '$ cat '; logExtension: '.log' }`

- [ ] **Step 1: Hand-off config and consts**

`src/config/handoff.config.ts`:

```ts
import { SEAM_KIND } from '@/consts/rabbit.consts';

const LINE_RATIO = 0.5;

/** Where the rabbit sits on screen: the land seam ends and Journey's route starts at this line. */
export const HANDOFF = {
  lineRatio: LINE_RATIO,
  /** The same line in ScrollTrigger's `start`/`end` syntax. */
  line: `${LINE_RATIO * 100}%`,
  seamRabbitSelector: `[data-seam="${SEAM_KIND.land}"] [data-falling-rabbit]`,
} as const;
```

`src/consts/journey.consts.ts`:

```ts
/** Text the Journey section shows. */
export const JOURNEY_TEXT = {
  wakeUp: 'wake up, Visitor…',
  cardPrompt: '$ cat ',
  logExtension: '.log',
} as const;
```

`src/features/journey/scroll/journeyScroll.consts.ts`:

```ts
/** Rabbit `scaleX`: the lucide rabbit faces right. */
export const FACING = { right: 1, left: -1 } as const;

/** Active index before the rabbit reaches the first station. */
export const NO_STATION = -1;

export const JOURNEY_SELECTORS = {
  binary: '[data-binary]',
  dash: '[data-dash]',
} as const;
```

`src/features/journey/scroll/journeyScroll.types.ts`:

```ts
import type { FACING } from './journeyScroll.consts';

export type Facing = (typeof FACING)[keyof typeof FACING];

/** A spot on the route at a given y, with how far along its segment it is. */
export interface RoutePosition {
  x: number;
  y: number;
  segmentIndex: number;
  along: number;
}

/** Rabbit feet position on the route. */
export interface RabbitPose {
  x: number;
  y: number;
  facing: Facing;
  visible: boolean;
}

/** The title's box in scene px, stretched down by the rabbit's height so it hides fully under it. */
export interface TitleBand {
  top: number;
  bottom: number;
  left: number;
  width: number;
}
```

- [ ] **Step 2: Write the failing scroll-math tests**

`src/features/journey/scroll/journeyScroll.utils.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { HANDOFF } from '@/config/handoff.config';
import { ROUTE, STATION_LAYOUT } from '@/config/journey.config';
import { buildRoute } from '../route/buildRoute';
import { FACING, NO_STATION } from './journeyScroll.consts';
import {
  activeStationAtY,
  digitsAtY,
  hasArrived,
  positionAtY,
  rabbitPose,
  revealedDigits,
  stationScrollTop,
  tunnelLetter,
} from './journeyScroll.utils';

const route = buildRoute({ slots: STATION_LAYOUT, viewportWidth: 1440 });
const stationY = (index: number) => route.points[index]?.y ?? 0;

describe('positionAtY', () => {
  it('is the start at y 0', () => {
    expect(positionAtY(route, 0)).toMatchObject({ ...route.start, segmentIndex: 0, along: 0 });
  });

  it('lands exactly on a station at its y', () => {
    const position = positionAtY(route, stationY(2));

    expect(position.x).toBeCloseTo(route.points[2]?.x ?? 0, 5);
    expect(position.segmentIndex).toBe(2);
  });

  it('clamps past the end', () => {
    expect(positionAtY(route, route.end.y + 500)).toMatchObject(route.end);
  });
});

describe('digitsAtY', () => {
  it('shows nothing at the start', () => {
    expect(digitsAtY(route, 0).every((count) => count === 0)).toBe(true);
  });

  it('fills passed segments and nothing after the current one', () => {
    const digits = digitsAtY(route, stationY(3) + 1);

    expect(digits.slice(0, 4)).toEqual(route.segments.slice(0, 4).map((segment) => segment.digits));
    expect(digits.slice(5).every((count) => count === 0)).toBe(true);
  });

  it('fills everything at the end', () => {
    expect(digitsAtY(route, route.end.y)).toEqual(route.segments.map((segment) => segment.digits));
  });
});

describe('revealedDigits', () => {
  it('waits until the rabbit clears the node gap', () => {
    const segment = route.segments[1];
    if (!segment) {
      throw new Error('no segment');
    }

    expect(revealedDigits(segment, ROUTE.nodeGapPx - 1)).toBe(0);
    expect(revealedDigits(segment, segment.length)).toBe(segment.digits);
  });
});

describe('activeStationAtY / hasArrived', () => {
  it('has no station before the first one', () => {
    expect(activeStationAtY(route, stationY(0) - 1)).toBe(NO_STATION);
  });

  it('activates a station once the rabbit reaches it', () => {
    expect(activeStationAtY(route, stationY(4))).toBe(4);
    expect(activeStationAtY(route, stationY(5) - 1)).toBe(4);
  });

  it('arrives only at the end', () => {
    expect(hasArrived(route, route.end.y - 1)).toBe(false);
    expect(hasArrived(route, route.end.y)).toBe(true);
  });
});

describe('rabbitPose', () => {
  it('is hidden at y 0, so the seam rabbit is the only one on screen', () => {
    expect(rabbitPose(route, 0, null).visible).toBe(false);
  });

  it('hides inside the title band', () => {
    const band = { top: 20, bottom: 140, left: 200, width: 320 };

    expect(rabbitPose(route, 80, band).visible).toBe(false);
    expect(rabbitPose(route, 160, band).visible).toBe(true);
  });

  it('faces the way the segment heads', () => {
    const first = route.segments[0];
    const expected = first && first.to.x < first.from.x ? FACING.left : FACING.right;

    expect(rabbitPose(route, 10, null).facing).toBe(expected);
  });
});

describe('tunnelLetter', () => {
  const band = { top: 0, bottom: 100, left: 100, width: 200 };

  it('is null outside the title', () => {
    expect(tunnelLetter(band, 20, { x: 150, y: 150, facing: FACING.right, visible: true })).toBeNull();
  });

  it('maps the rabbit x to the letter above it', () => {
    expect(tunnelLetter(band, 20, { x: 200, y: 50, facing: FACING.right, visible: false })).toBe(10);
  });
});

describe('stationScrollTop', () => {
  it('puts the station on the hand-off line, nudged past it', () => {
    const top = stationScrollTop(1000, { x: 0, y: 400 }, 800);

    expect(top).toBe(1000 + 400 - 800 * HANDOFF.lineRatio + ROUTE.scrollNudgePx);
  });
});
```

- [ ] **Step 3: Run to see it fail**

Run: `pnpm vitest run src/features/journey/scroll/journeyScroll.utils.test.ts`
Expected: FAIL, `Cannot find module './journeyScroll.utils'`.

- [ ] **Step 4: Write the scroll math**

`src/features/journey/scroll/journeyScroll.utils.ts`:

```ts
import { HANDOFF } from '@/config/handoff.config';
import { BINARY, ROUTE } from '@/config/journey.config';
import { clamp } from '@/utils/math.utils';
import type { JourneyRoute, RoutePoint, RouteSegment } from '../route/route.types';
import { FACING } from './journeyScroll.consts';
import type { RabbitPose, RoutePosition, TitleBand } from './journeyScroll.types';

/** The route only goes down, so every y maps to exactly one spot on it. */
export function positionAtY(route: JourneyRoute, y: number): RoutePosition {
  const clampedY = clamp(y, route.start.y, route.end.y);
  const found = route.segments.findIndex((segment) => clampedY <= segment.to.y);
  const segmentIndex = found === -1 ? route.segments.length - 1 : found;
  const segment = route.segments[segmentIndex];
  if (!segment) {
    return { ...route.start, segmentIndex: 0, along: 0 };
  }
  const span = segment.to.y - segment.from.y;
  const ratio = span === 0 ? 1 : (clampedY - segment.from.y) / span;
  const x = segment.from.x + (segment.to.x - segment.from.x) * ratio;

  return { x, y: clampedY, segmentIndex, along: segment.length * ratio };
}

export function revealedDigits(segment: RouteSegment, along: number): number {
  const count = Math.floor((along - ROUTE.nodeGapPx) / BINARY.charPx);

  return clamp(count, 0, segment.digits);
}

/** Digits to show per segment: passed ones full, the current one up to the rabbit, later ones none. */
export function digitsAtY(route: JourneyRoute, y: number): number[] {
  const position = positionAtY(route, y);
  const done = hasArrived(route, y);

  return route.segments.map((segment, index) => {
    if (done || index < position.segmentIndex) {
      return segment.digits;
    }
    if (index > position.segmentIndex) {
      return 0;
    }

    return revealedDigits(segment, position.along);
  });
}

/** Last station the rabbit has reached; `NO_STATION` (-1) before the first. */
export function activeStationAtY(route: JourneyRoute, y: number): number {
  const reached = route.points.filter((point) => point.y <= y);

  return reached.length - 1;
}

export function hasArrived(route: JourneyRoute, y: number): boolean {
  return y >= route.end.y;
}

function insideBand(y: number, band: TitleBand | null): boolean {
  return band !== null && y >= band.top && y <= band.bottom;
}

export function rabbitPose(route: JourneyRoute, y: number, band: TitleBand | null): RabbitPose {
  const position = positionAtY(route, y);
  const segment = route.segments[position.segmentIndex];
  const headsLeft = segment ? segment.to.x < segment.from.x : false;
  const facing = headsLeft ? FACING.left : FACING.right;
  const visible = y > 0 && !insideBand(position.y, band);

  return { x: position.x, y: position.y, facing, visible };
}

/** Index of the title letter right above the rabbit while it tunnels, or null outside the title. */
export function tunnelLetter(band: TitleBand, letterCount: number, pose: RabbitPose): number | null {
  if (!insideBand(pose.y, band) || band.width <= 0 || letterCount === 0) {
    return null;
  }
  const index = Math.floor(((pose.x - band.left) / band.width) * letterCount);

  return clamp(index, 0, letterCount - 1);
}

/** Scroll position that puts the station on the hand-off line. */
export function stationScrollTop(sceneTop: number, point: RoutePoint, viewportHeight: number): number {
  const top = sceneTop + point.y - viewportHeight * HANDOFF.lineRatio;

  return Math.ceil(top) + ROUTE.scrollNudgePx;
}
```

- [ ] **Step 5: Run the scroll tests**

Run: `pnpm vitest run src/features/journey/scroll`
Expected: PASS.

- [ ] **Step 6: Station consts and types**

`src/features/journey/station/station.consts.ts`:

```ts
/** Where the active card sits: beside the node (outer side) or docked at the bottom of the screen. */
export const CARD_PLACEMENT = { left: 'left', right: 'right', dock: 'dock' } as const;

/** Where a station's year/title/org sit relative to its node. */
export const LABEL_SIDE = { below: 'below', left: 'left', right: 'right' } as const;
```

`src/features/journey/station/station.types.ts`:

```ts
import type { CARD_PLACEMENT, LABEL_SIDE } from './station.consts';

export type CardPlacement = (typeof CARD_PLACEMENT)[keyof typeof CARD_PLACEMENT];
export type LabelSide = (typeof LABEL_SIDE)[keyof typeof LABEL_SIDE];
```

- [ ] **Step 7: Write the failing station-util tests**

`src/features/journey/station/station.utils.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { ROUTE, STATION_CARD } from '@/config/journey.config';
import { CARD_PLACEMENT, LABEL_SIDE } from './station.consts';
import { cardCommand, cardPlacement, cardPosition, labelSide } from './station.utils';

describe('cardPlacement', () => {
  it('puts a left station card on the outer left when the screen has room', () => {
    expect(cardPlacement({ x: 180, y: 0 }, ROUTE.maxWidthPx, 1440)).toBe(CARD_PLACEMENT.left);
  });

  it('puts a right station card on the outer right', () => {
    expect(cardPlacement({ x: 540, y: 0 }, ROUTE.maxWidthPx, 1440)).toBe(CARD_PLACEMENT.right);
  });

  it('docks when the outer side is too narrow', () => {
    expect(cardPlacement({ x: 180, y: 0 }, ROUTE.maxWidthPx, 1024)).toBe(CARD_PLACEMENT.dock);
  });
});

describe('cardPosition', () => {
  it('anchors a left card by its right edge', () => {
    expect(cardPosition({ x: 180, y: 300 }, CARD_PLACEMENT.left, 720)).toEqual({
      top: 300,
      right: 720 - 180 + STATION_CARD.offsetPx,
      width: STATION_CARD.widthPx,
    });
  });

  it('anchors a right card by its left edge', () => {
    expect(cardPosition({ x: 540, y: 300 }, CARD_PLACEMENT.right, 720)).toEqual({
      top: 300,
      left: 540 + STATION_CARD.offsetPx,
      width: STATION_CARD.widthPx,
    });
  });
});

describe('labelSide', () => {
  it('goes under the node on desktop', () => {
    expect(labelSide({ x: 100, y: 0 }, 720, true)).toBe(LABEL_SIDE.below);
  });

  it('points toward the centre on phones', () => {
    expect(labelSide({ x: 60, y: 0 }, 312, false)).toBe(LABEL_SIDE.right);
    expect(labelSide({ x: 250, y: 0 }, 312, false)).toBe(LABEL_SIDE.left);
  });
});

describe('cardCommand', () => {
  it('cats the station log', () => {
    expect(cardCommand('intel')).toBe('$ cat intel.log');
  });
});
```

- [ ] **Step 8: Run to see it fail**

Run: `pnpm vitest run src/features/journey/station/station.utils.test.ts`
Expected: FAIL, `Cannot find module './station.utils'`.

- [ ] **Step 9: Write the station utils**

`src/features/journey/station/station.utils.ts`:

```ts
import type { CSSProperties } from 'react';
import { ROUTE, STATION_CARD } from '@/config/journey.config';
import { JOURNEY_TEXT } from '@/consts/journey.consts';
import type { RoutePoint } from '../route/route.types';
import { CARD_PLACEMENT, LABEL_SIDE } from './station.consts';
import type { CardPlacement, LabelSide } from './station.types';

/** Outer side of the node (away from the centre, where the lines cross); dock if the card doesn't fit there. */
export function cardPlacement(
  point: RoutePoint,
  routeWidth: number,
  viewportWidth: number,
): CardPlacement {
  const margin = (viewportWidth - routeWidth) / 2;
  const outerIsLeft = point.x < routeWidth / 2;
  const outerRoom = outerIsLeft ? margin + point.x : margin + routeWidth - point.x;
  const needed = STATION_CARD.offsetPx + STATION_CARD.widthPx + ROUTE.gutterPx;
  if (outerRoom < needed) {
    return CARD_PLACEMENT.dock;
  }

  return outerIsLeft ? CARD_PLACEMENT.left : CARD_PLACEMENT.right;
}

/** Absolute position inside the route scene; the card centres on the node with `-translate-y-1/2`. */
export function cardPosition(
  point: RoutePoint,
  placement: CardPlacement,
  routeWidth: number,
): CSSProperties {
  if (placement === CARD_PLACEMENT.left) {
    return {
      top: point.y,
      right: routeWidth - point.x + STATION_CARD.offsetPx,
      width: STATION_CARD.widthPx,
    };
  }

  return { top: point.y, left: point.x + STATION_CARD.offsetPx, width: STATION_CARD.widthPx };
}

/** Desktop has room under the node; a phone zigzag doesn't, so the label sits beside it toward the centre. */
export function labelSide(point: RoutePoint, routeWidth: number, isDesktop: boolean): LabelSide {
  if (isDesktop) {
    return LABEL_SIDE.below;
  }

  return point.x < routeWidth / 2 ? LABEL_SIDE.right : LABEL_SIDE.left;
}

export function cardCommand(stationId: string): string {
  return `${JOURNEY_TEXT.cardPrompt}${stationId}${JOURNEY_TEXT.logExtension}`;
}
```

- [ ] **Step 10: Run the Task 2 tests**

Run: `pnpm vitest run src/features/journey/scroll src/features/journey/station`
Expected: PASS.

---

### Task 3: Decode and typing text

**Files:**
- Create: `src/features/journey/decode/decode.utils.ts`, `useDecodeText.ts`, `useTypedText.ts`, `DecodeText.tsx`, `TypedText.tsx`, `TunnelTitle.tsx`
- Create: `src/components/TerminalCursor.tsx`
- Modify: `src/features/bulletTime/terminal/TerminalLine.tsx`
- Test: `src/features/journey/decode/decode.utils.test.ts`, `src/features/journey/decode/text.test.tsx`

**Interfaces:**
- Consumes: `DECODE`, `TYPING`, `RAIN_GLYPHS` (`@/config/matrixRain.config`), `randomGlyph` (`@/utils/random.utils`), `Random` (`@/types/random.types`).
- Produces:
  - `decodeFrame(text: string, settled: number, random: Random): string`
  - `scrambleAround(text: string, center: number | null, random: Random): string[]`
  - `typedSlice(text: string, count: number): string`
  - `useDecodeText(text: string, play: boolean): string`
  - `useTypedText(text: string, play: boolean): string`. `play` is read at mount: true starts from empty, false shows the full text.
  - `<DecodeText text play className? />`
  - `<TypedText text play />`
  - `<TunnelTitle text lettersRef />` renders `[data-tunnel-title][data-text]` with one fixed-width `span` per letter
  - `<TerminalCursor />`

- [ ] **Step 1: Write the failing util tests**

`src/features/journey/decode/decode.utils.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { RAIN_GLYPHS } from '@/config/matrixRain.config';
import { DECODE } from '@/config/journey.config';
import { createSeededRandom } from '@/utils/random.utils';
import { decodeFrame, scrambleAround, typedSlice } from './decode.utils';

describe('decodeFrame', () => {
  it('keeps settled characters and scrambles the rest into rain glyphs', () => {
    const frame = Array.from(decodeFrame('INTEL', 2, createSeededRandom(1)));

    expect(frame.slice(0, 2).join('')).toBe('IN');
    frame.slice(2).forEach((char) => {
      expect(RAIN_GLYPHS).toContain(char);
    });
  });

  it('keeps spaces so words keep their shape', () => {
    expect(decodeFrame('A B', 0, createSeededRandom(1))[1]).toBe(' ');
  });

  it('is the real text once everything settled', () => {
    expect(decodeFrame('Intel', 5, createSeededRandom(1))).toBe('Intel');
  });
});

describe('scrambleAround', () => {
  it('leaves the text alone with no centre', () => {
    expect(scrambleAround('DECODE', null, createSeededRandom(1)).join('')).toBe('DECODE');
  });

  it('scrambles only letters within the tunnel radius', () => {
    const chars = scrambleAround('ABCDEFGHIJ', 5, createSeededRandom(1));

    chars.forEach((char, index) => {
      const near = Math.abs(index - 5) <= DECODE.tunnelRadius;
      if (near) {
        expect(RAIN_GLYPHS).toContain(char);
      } else {
        expect(char).toBe('ABCDEFGHIJ'[index]);
      }
    });
  });
});

describe('typedSlice', () => {
  it('cuts by characters, not UTF-16 units', () => {
    expect(typedSlice('wake up…', 8)).toBe('wake up…');
    expect(typedSlice('wake up…', 4)).toBe('wake');
  });
});
```

- [ ] **Step 2: Run to see it fail**

Run: `pnpm vitest run src/features/journey/decode/decode.utils.test.ts`
Expected: FAIL, `Cannot find module './decode.utils'`.

- [ ] **Step 3: Write the utils**

`src/features/journey/decode/decode.utils.ts`:

```ts
import { DECODE } from '@/config/journey.config';
import { RAIN_GLYPHS } from '@/config/matrixRain.config';
import type { Random } from '@/types/random.types';
import { randomGlyph } from '@/utils/random.utils';

function isBlank(char: string): boolean {
  return char.trim() === '';
}

/** First `settled` characters are real, the rest are rain glyphs (spaces stay spaces). */
export function decodeFrame(text: string, settled: number, random: Random): string {
  const chars = Array.from(text).map((char, index) => {
    if (index < settled || isBlank(char)) {
      return char;
    }

    return randomGlyph(RAIN_GLYPHS, random);
  });

  return chars.join('');
}

/** Title letters with the ones near `center` swapped for rain glyphs; null leaves the title alone. */
export function scrambleAround(text: string, center: number | null, random: Random): string[] {
  return Array.from(text).map((char, index) => {
    const near = center !== null && Math.abs(index - center) <= DECODE.tunnelRadius;
    if (!near || isBlank(char)) {
      return char;
    }

    return randomGlyph(RAIN_GLYPHS, random);
  });
}

export function typedSlice(text: string, count: number): string {
  return Array.from(text).slice(0, count).join('');
}
```

- [ ] **Step 4: Run the util tests**

Run: `pnpm vitest run src/features/journey/decode/decode.utils.test.ts`
Expected: PASS.

- [ ] **Step 5: Hooks**

`src/features/journey/decode/useDecodeText.ts`:

```ts
import { useEffect, useState } from 'react';
import { DECODE } from '@/config/journey.config';
import { decodeFrame } from './decode.utils';

/** While `play` is on, scrambles `text` and settles one character per tick. Returns the frame to show. */
export function useDecodeText(text: string, play: boolean): string {
  const [frame, setFrame] = useState<string | null>(null);

  useEffect(() => {
    if (!play) {
      return;
    }
    const length = Array.from(text).length;
    let settled = 0;
    const intervalId = window.setInterval(() => {
      settled += 1;
      const done = settled >= length;
      setFrame(done ? null : decodeFrame(text, settled, Math.random));
      if (done) {
        window.clearInterval(intervalId);
      }
    }, DECODE.stepMs);

    return () => {
      window.clearInterval(intervalId);
      setFrame(null);
    };
  }, [text, play]);

  return frame ?? text;
}
```

`src/features/journey/decode/useTypedText.ts`:

```ts
import { useEffect, useState } from 'react';
import { TYPING } from '@/config/journey.config';
import { typedSlice } from './decode.utils';

/** Types `text` one character per tick. `play` is read at mount: mount the typing element when it should start. */
export function useTypedText(text: string, play: boolean): string {
  const [count, setCount] = useState<number | null>(play ? 0 : null);

  useEffect(() => {
    if (!play) {
      return;
    }
    const length = Array.from(text).length;
    let typed = 0;
    const intervalId = window.setInterval(() => {
      typed += 1;
      const done = typed >= length;
      setCount(done ? null : typed);
      if (done) {
        window.clearInterval(intervalId);
      }
    }, TYPING.charMs);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [text, play]);

  return count === null ? text : typedSlice(text, count);
}
```

- [ ] **Step 6: Shared cursor**

`src/components/TerminalCursor.tsx`:

```tsx
/** Blinking block cursor (blink lives in `.terminal-cursor`, off under reduced motion). */
export const TerminalCursor = () => {
  return (
    <span
      aria-hidden="true"
      className="terminal-cursor ml-1 inline-block h-[0.9em] w-[0.5em] translate-y-[0.125em] bg-matrix align-top"
    />
  );
};
```

In `src/features/bulletTime/terminal/TerminalLine.tsx`, replace the inline cursor `<span className="terminal-cursor …" />` with `<TerminalCursor />` and add `import { TerminalCursor } from '@/components/TerminalCursor';`. Run `pnpm vitest run src/features/bulletTime`. Expected: PASS, unchanged.

- [ ] **Step 7: Text components**

`src/features/journey/decode/DecodeText.tsx`:

```tsx
import { useDecodeText } from './useDecodeText';

interface DecodeTextProps {
  text: string;
  play: boolean;
  className?: string;
}

/** Screen readers always get the real text; the scrambled frame is visual only. */
export const DecodeText = ({ text, play, className }: DecodeTextProps) => {
  const frame = useDecodeText(text, play);
  const settled = frame === text;

  return (
    <span className={className}>
      {settled ? (
        text
      ) : (
        <>
          <span className="sr-only">{text}</span>
          <span aria-hidden="true">{frame}</span>
        </>
      )}
    </span>
  );
};
```

`src/features/journey/decode/TypedText.tsx`:

```tsx
import { useTypedText } from './useTypedText';

interface TypedTextProps {
  text: string;
  /** Read at mount: true types from empty, false shows the text at once. */
  play: boolean;
}

/** Screen readers get the full text at once; the typing is visual only. */
export const TypedText = ({ text, play }: TypedTextProps) => {
  const typed = useTypedText(text, play);
  const done = typed === text;

  return done ? (
    <>{text}</>
  ) : (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{typed}</span>
    </>
  );
};
```

`src/features/journey/decode/TunnelTitle.tsx`:

```tsx
import type { Ref } from 'react';

interface TunnelTitleProps {
  text: string;
  /** The scroll frame rewrites these letters while the rabbit passes under the title. */
  lettersRef: Ref<HTMLSpanElement>;
}

/** One fixed-width cell per letter, so a swapped glyph never shifts the title. */
export const TunnelTitle = ({ text, lettersRef }: TunnelTitleProps) => {
  const letters = Array.from(text);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={lettersRef} aria-hidden="true" data-tunnel-title data-text={text}>
        {letters.map((letter, index) => (
          <span key={index} className="inline-block w-[1ch] text-center">
            {letter}
          </span>
        ))}
      </span>
    </>
  );
};
```

- [ ] **Step 8: Component tests**

`src/features/journey/decode/text.test.tsx`:

```tsx
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DECODE, TYPING } from '@/config/journey.config';
import { DecodeText } from './DecodeText';
import { TunnelTitle } from './TunnelTitle';
import { TypedText } from './TypedText';

describe('journey text effects', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('DecodeText shows the real text at rest', () => {
    render(<DecodeText text="Intel" play={false} />);
    expect(screen.getByText('Intel')).toBeInTheDocument();
  });

  it('DecodeText scrambles visually, keeps the real text for screen readers, then settles', () => {
    const { container } = render(<DecodeText text="Intel" play />);
    act(() => {
      vi.advanceTimersByTime(DECODE.stepMs);
    });
    expect(container.querySelector('.sr-only')).toHaveTextContent('Intel');
    expect(container.querySelector('[aria-hidden="true"]')).not.toHaveTextContent('Intel');

    act(() => {
      vi.advanceTimersByTime(DECODE.stepMs * 5);
    });
    expect(container.querySelector('.sr-only')).toBeNull();
    expect(screen.getByText('Intel')).toBeInTheDocument();
  });

  it('TypedText types from empty when playing', () => {
    const { container } = render(<TypedText text="wake" play />);
    expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent('');

    act(() => {
      vi.advanceTimersByTime(TYPING.charMs * 2);
    });
    expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent('wa');

    act(() => {
      vi.advanceTimersByTime(TYPING.charMs * 2);
    });
    expect(container).toHaveTextContent('wake');
    expect(container.querySelector('.sr-only')).toBeNull();
  });

  it('TypedText shows everything at once when not playing', () => {
    render(<TypedText text="wake" play={false} />);
    expect(screen.getByText('wake')).toBeInTheDocument();
  });

  it('TunnelTitle has one hidden cell per letter and the real title for screen readers', () => {
    const { container } = render(<TunnelTitle text="DECODE MY" lettersRef={null} />);
    const letters = container.querySelector('[data-tunnel-title]');

    expect(letters).toHaveAttribute('aria-hidden', 'true');
    expect(letters?.children).toHaveLength(9);
    expect(container.querySelector('.sr-only')).toHaveTextContent('DECODE MY');
  });
});
```

Run: `pnpm vitest run src/features/journey/decode`
Expected: PASS.

---

### Task 4: Route drawing and the route rabbit

**Files:**
- Modify: `src/index.css`
- Create: `src/features/journey/path/route.styles.ts`, `RouteSegmentLine.tsx`, `RouteLines.tsx`, `RouteRabbit.tsx`
- Test: `src/features/journey/path/path.test.tsx`

**Interfaces:**
- Consumes: `JourneyRoute`, `RouteSegment`, `RoutePoint`, `segmentTextLayout`, `binaryDigits`, `dashStart`, `BINARY`, `ROUTE_DASH`, `FALL`, `RABBIT_COLORS`.
- Produces:
  - `<RouteLines route fullyVisited />`: one `<g>` per segment with `line[data-dash]` and `text[data-binary]`, in segment order
  - `<RouteRabbit rabbitRef restAt: RoutePoint | null />`: `div[data-route-rabbit]`, feet at the point
  - `BINARY_STYLE`, `ROUTE_RABBIT_STYLE`, `restingRabbitStyle(point)`

- [ ] **Step 1: Add the token**

In `src/index.css`, inside the `@theme` block that defines `--color-matrix`, add after it:

```css
  --color-matrix-bright: #4ade80;
```

- [ ] **Step 2: Styles**

`src/features/journey/path/route.styles.ts`:

```ts
import type { CSSProperties } from 'react';
import { BINARY } from '@/config/journey.config';
import { FALL, RABBIT_COLORS } from '@/config/rabbit.config';
import type { RoutePoint } from '../route/route.types';

export const BINARY_STYLE: CSSProperties = {
  fontSize: BINARY.fontPx,
  filter: BINARY.glow,
};

/** Same rabbit as the seam's. Margins put its feet (bottom centre) on the translated point. */
export const ROUTE_RABBIT_STYLE: CSSProperties = {
  width: FALL.sizePx,
  height: FALL.sizePx,
  marginLeft: -FALL.sizePx / 2,
  marginTop: -FALL.sizePx,
  color: RABBIT_COLORS.fall,
  filter: `drop-shadow(0 0 ${FALL.glowPx}px ${RABBIT_COLORS.fallGlow})`,
  opacity: 0,
};

export function restingRabbitStyle(point: RoutePoint): CSSProperties {
  return {
    ...ROUTE_RABBIT_STYLE,
    opacity: 1,
    transform: `translate(${point.x}px, ${point.y}px)`,
  };
}
```

- [ ] **Step 3: Segment and lines**

`src/features/journey/path/RouteSegmentLine.tsx`:

```tsx
import { BINARY, ROUTE_DASH } from '@/config/journey.config';
import type { RouteSegment } from '../route/route.types';
import { binaryDigits, dashStart, segmentTextLayout } from '../route/route.utils';
import { BINARY_STYLE } from './route.styles';

interface RouteSegmentLineProps {
  segment: RouteSegment;
  /** Static full binary (reduced motion). With motion the scroll frame writes digits and dash start. */
  visited: boolean;
}

export const RouteSegmentLine = ({ segment, visited }: RouteSegmentLineProps) => {
  const shown = visited ? segment.digits : 0;
  const start = dashStart(segment, shown);
  const layout = segmentTextLayout(segment);
  const rotate = `rotate(${layout.rotateDeg} ${segment.from.x} ${segment.from.y})`;
  const textLength = shown > 0 ? shown * BINARY.charPx : undefined;

  return (
    <g>
      <line
        data-dash
        x1={start.x}
        y1={start.y}
        x2={segment.to.x}
        y2={segment.to.y}
        className="stroke-matrix/25"
        strokeWidth={1.5}
        strokeDasharray={ROUTE_DASH}
        strokeLinecap="round"
      />
      <text
        data-binary
        x={segment.from.x}
        y={segment.from.y}
        dx={layout.dx}
        textAnchor={layout.anchor}
        dominantBaseline="central"
        transform={rotate}
        textLength={textLength}
        lengthAdjust="spacing"
        className="fill-matrix-bright font-terminal"
        style={BINARY_STYLE}
      >
        {binaryDigits(shown)}
      </text>
    </g>
  );
};
```

`src/features/journey/path/RouteLines.tsx`:

```tsx
import type { JourneyRoute } from '../route/route.types';
import { RouteSegmentLine } from './RouteSegmentLine';

interface RouteLinesProps {
  route: JourneyRoute;
  fullyVisited: boolean;
}

export const RouteLines = ({ route, fullyVisited }: RouteLinesProps) => {
  const viewBox = `0 0 ${route.width} ${route.height}`;

  return (
    <svg
      aria-hidden="true"
      data-route
      className="pointer-events-none absolute inset-0 overflow-visible"
      width={route.width}
      height={route.height}
      viewBox={viewBox}
      fill="none"
    >
      {route.segments.map((segment, index) => (
        <RouteSegmentLine key={index} segment={segment} visited={fullyVisited} />
      ))}
    </svg>
  );
};
```

- [ ] **Step 4: Rabbit**

`src/features/journey/path/RouteRabbit.tsx`:

```tsx
import { Rabbit } from 'lucide-react';
import type { Ref } from 'react';
import type { RoutePoint } from '../route/route.types';
import { restingRabbitStyle, ROUTE_RABBIT_STYLE } from './route.styles';

interface RouteRabbitProps {
  rabbitRef: Ref<HTMLDivElement>;
  /** Reduced motion: sits still here. Otherwise hidden until the scroll frame moves it. */
  restAt: RoutePoint | null;
}

/** z-30 like the seam rabbit, so it walks above the section veil. */
export const RouteRabbit = ({ rabbitRef, restAt }: RouteRabbitProps) => {
  const style = restAt ? restingRabbitStyle(restAt) : ROUTE_RABBIT_STYLE;

  return (
    <div
      ref={rabbitRef}
      aria-hidden="true"
      data-route-rabbit
      className="pointer-events-none absolute top-0 left-0 z-30 will-change-transform"
      style={style}
    >
      <Rabbit className="size-full" />
    </div>
  );
};
```

- [ ] **Step 5: Tests**

`src/features/journey/path/path.test.tsx`:

```tsx
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { STATION_LAYOUT } from '@/config/journey.config';
import { buildRoute } from '../route/buildRoute';
import { binaryDigits } from '../route/route.utils';
import { RouteLines } from './RouteLines';
import { RouteRabbit } from './RouteRabbit';

const route = buildRoute({ slots: STATION_LAYOUT, viewportWidth: 1024 });

describe('RouteLines', () => {
  it('is decoration only, one dash + binary per segment', () => {
    const { container } = render(<RouteLines route={route} fullyVisited={false} />);

    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('[data-dash]')).toHaveLength(route.segments.length);
    expect(container.querySelectorAll('[data-binary]')).toHaveLength(route.segments.length);
  });

  it('starts with no binary', () => {
    const { container } = render(<RouteLines route={route} fullyVisited={false} />);

    container.querySelectorAll('[data-binary]').forEach((text) => {
      expect(text.textContent).toBe('');
    });
  });

  it('shows every segment as binary when fully visited', () => {
    const { container } = render(<RouteLines route={route} fullyVisited />);
    const texts = Array.from(container.querySelectorAll('[data-binary]'));

    texts.forEach((text, index) => {
      expect(text.textContent).toBe(binaryDigits(route.segments[index]?.digits ?? 0));
    });
  });
});

describe('RouteRabbit', () => {
  it('stays hidden until the scroll frame moves it', () => {
    const { container } = render(<RouteRabbit rabbitRef={null} restAt={null} />);

    expect(container.querySelector('[data-route-rabbit]')).toHaveStyle({ opacity: '0' });
  });

  it('rests visibly at the given point', () => {
    const { container } = render(<RouteRabbit rabbitRef={null} restAt={route.end} />);

    expect(container.querySelector('[data-route-rabbit]')).toHaveStyle({ opacity: '1' });
  });
});
```

Run: `pnpm vitest run src/features/journey/path`
Expected: PASS.

---

### Task 5: Stations, card and ending

**Files:**
- Create: `src/features/journey/station/station.styles.ts`, `Station.tsx`, `StationList.tsx`, `StationCard.tsx`
- Move: `src/features/journey/stationIcons.ts` → `station/stationIcons.ts`; `formatPeriod.ts` + `formatPeriod.test.ts` → `station/` (use `git mv`, no content change)
- Create: `src/features/journey/ending/WakeUpVisitor.tsx`
- Test: `src/features/journey/station/station.test.tsx`

**Interfaces:**
- Consumes: `LABEL_SIDE`, `LabelSide`, `labelSide`, `cardCommand`, `DecodeText`, `TypedText`, `TerminalCursor`, `JourneyRoute`, `RoutePoint`, `JOURNEY_TEXT`, `FALL`.
- Produces:
  - `<StationList route isDesktop activeIndex animate onSelect: (index: number) => void />`: `ol[aria-label="Career milestones"]`
  - `<StationCard station play className? style? />`: `aria-live="polite"` terminal card
  - `<WakeUpVisitor end arrived animate />`

- [ ] **Step 1: Station styles**

`src/features/journey/station/station.styles.ts`:

```ts
import type { LabelSide } from './station.types';

/** Lays the node and label out so the node centre (size-14 → 1.75rem radius) sits on the route point. */
export const LABEL_SIDE_CLASSES: Record<LabelSide, string> = {
  below: 'w-44 -translate-x-1/2 -translate-y-7 flex-col items-center text-center',
  right: 'w-48 -translate-x-7 -translate-y-1/2 flex-row items-center text-left',
  left: 'w-48 -translate-x-[calc(100%-1.75rem)] -translate-y-1/2 flex-row-reverse items-center text-right',
};

export const NODE_REACHED = 'border-matrix shadow-[0_0_18px_rgb(31_168_79/0.55)]';
export const NODE_AHEAD = 'border-matrix/40';
```

- [ ] **Step 2: Station**

`src/features/journey/station/Station.tsx`:

```tsx
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { JourneyStation } from '@/types/journey.types';
import { DecodeText } from '../decode/DecodeText';
import type { RoutePoint } from '../route/route.types';
import { LABEL_SIDE_CLASSES, NODE_AHEAD, NODE_REACHED } from './station.styles';
import type { LabelSide } from './station.types';
import { STATION_ICONS } from './stationIcons';

interface StationProps {
  station: JourneyStation;
  point: RoutePoint;
  side: LabelSide;
  isActive: boolean;
  isReached: boolean;
  /** Decode the label when the rabbit reaches it (motion on). */
  decode: boolean;
  onSelect: () => void;
}

export const Station = ({ station, point, side, isActive, isReached, decode, onSelect }: StationProps) => {
  const Icon = STATION_ICONS[station.kind];
  const play = decode && isActive;

  return (
    <li className="absolute" style={{ left: point.x, top: point.y }}>
      <Button
        type="button"
        variant="ghost"
        size="none"
        onClick={onSelect}
        aria-current={isActive ? 'step' : undefined}
        className={cn(
          'flex h-auto gap-2 rounded-xl p-0 font-normal whitespace-normal hover:bg-transparent hover:text-inherit dark:hover:bg-transparent',
          'focus-visible:ring-matrix/60 focus-visible:outline-hidden',
          LABEL_SIDE_CLASSES[side],
          isReached ? 'opacity-100' : 'opacity-60',
        )}
      >
        <span
          className={cn(
            'grid size-14 shrink-0 place-items-center rounded-full border bg-black/70 transition-[box-shadow,transform] duration-500 motion-reduce:transition-none',
            isReached ? NODE_REACHED : NODE_AHEAD,
            isActive ? 'scale-110 motion-reduce:scale-100' : null,
          )}
        >
          <Icon aria-hidden="true" className="size-7 text-matrix" strokeWidth={1.25} />
        </span>
        <span className="flex flex-col gap-0.5">
          <DecodeText
            text={String(station.year)}
            play={play}
            className="font-display text-2xl leading-none tracking-wide text-white"
          />
          <DecodeText text={station.title} play={play} className="text-sm leading-tight text-white" />
          <DecodeText text={station.org} play={play} className="text-xs text-white/80" />
        </span>
      </Button>
    </li>
  );
};
```

- [ ] **Step 3: Station list**

`src/features/journey/station/StationList.tsx`:

```tsx
import { journey } from '@/content/journey';
import type { JourneyRoute } from '../route/route.types';
import { Station } from './Station';
import { labelSide } from './station.utils';

interface StationListProps {
  route: JourneyRoute;
  isDesktop: boolean;
  activeIndex: number;
  /** Motion on: stations decode and only reached ones are bright. */
  animate: boolean;
  onSelect: (index: number) => void;
}

export const StationList = ({ route, isDesktop, activeIndex, animate, onSelect }: StationListProps) => {
  return (
    // Explicit role: Tailwind's list reset makes Safari/VoiceOver drop list semantics.
    // eslint-disable-next-line jsx-a11y/no-redundant-roles
    <ol role="list" aria-label="Career milestones">
      {journey.map((station, index) => {
        const point = route.points[index];
        if (!point) {
          return null;
        }

        return (
          <Station
            key={station.id}
            station={station}
            point={point}
            side={labelSide(point, route.width, isDesktop)}
            isActive={index === activeIndex}
            isReached={!animate || index <= activeIndex}
            decode={animate}
            onSelect={() => {
              onSelect(index);
            }}
          />
        );
      })}
    </ol>
  );
};
```

- [ ] **Step 4: Terminal card**

`src/features/journey/station/StationCard.tsx`:

```tsx
import type { CSSProperties } from 'react';
import { TerminalCursor } from '@/components/TerminalCursor';
import { cn } from '@/lib/utils';
import type { JourneyStation } from '@/types/journey.types';
import { TypedText } from '../decode/TypedText';
import { formatPeriod } from './formatPeriod';
import { cardCommand } from './station.utils';

interface StationCardProps {
  station: JourneyStation;
  /** Type the summary (motion on). Read at mount: key the card by station. */
  play: boolean;
  className?: string;
  style?: CSSProperties;
}

/** Active station as a small terminal. Polite live region: screen readers hear the full text once. */
export const StationCard = ({ station, play, className, style }: StationCardProps) => {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className={cn(
        'z-20 rounded-md border border-matrix/40 bg-black/85 p-4 font-terminal text-matrix shadow-[0_0_24px_rgb(31_168_79/0.25)]',
        className,
      )}
      style={style}
    >
      <p className="text-white">{cardCommand(station.id)}</p>
      <p className="mt-1 text-base leading-tight">
        {formatPeriod(station)} · {station.org} · {station.title}
      </p>
      <p className="mt-2 text-lg leading-snug">
        <TypedText text={station.summary} play={play} />
        <TerminalCursor />
      </p>
    </div>
  );
};
```

- [ ] **Step 5: Ending**

`src/features/journey/ending/WakeUpVisitor.tsx`:

```tsx
import { TerminalCursor } from '@/components/TerminalCursor';
import { FALL } from '@/config/rabbit.config';
import { JOURNEY_TEXT } from '@/consts/journey.consts';
import { TypedText } from '../decode/TypedText';
import type { RoutePoint } from '../route/route.types';

interface WakeUpVisitorProps {
  end: RoutePoint;
  arrived: boolean;
  animate: boolean;
}

/** Right of the resting rabbit at the route's end. Types once when the rabbit arrives. */
export const WakeUpVisitor = ({ end, arrived, animate }: WakeUpVisitorProps) => {
  const showText = arrived || !animate;
  const style = { left: end.x + FALL.sizePx / 2, top: end.y - FALL.sizePx / 2 };

  return (
    <p
      className="absolute -translate-y-1/2 font-terminal text-xl whitespace-nowrap text-matrix"
      style={style}
    >
      {showText ? <TypedText text={JOURNEY_TEXT.wakeUp} play={animate} /> : null}
      <TerminalCursor />
    </p>
  );
};
```

- [ ] **Step 6: Tests**

`src/features/journey/station/station.test.tsx`:

```tsx
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { STATION_LAYOUT, TYPING } from '@/config/journey.config';
import { JOURNEY_TEXT } from '@/consts/journey.consts';
import { journey } from '@/content/journey';
import { WakeUpVisitor } from '../ending/WakeUpVisitor';
import { buildRoute } from '../route/buildRoute';
import { StationCard } from './StationCard';
import { StationList } from './StationList';

const route = buildRoute({ slots: STATION_LAYOUT, viewportWidth: 1024 });
const firstStation = journey[0];
if (!firstStation) {
  throw new Error('journey content is empty');
}

describe('StationList', () => {
  it('renders every station as a button and reports clicks', async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<StationList route={route} isDesktop activeIndex={0} animate={false} onSelect={onSelect} />);
    const buttons = within(screen.getByRole('list', { name: 'Career milestones' })).getAllByRole('button');

    expect(buttons).toHaveLength(journey.length);
    expect(buttons[0]).toHaveAttribute('aria-current', 'step');

    await user.click(buttons[3] as HTMLElement);
    expect(onSelect).toHaveBeenCalledWith(3);
  });
});

describe('StationCard', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('is a live terminal with the full summary for screen readers', () => {
    render(<StationCard station={firstStation} play={false} />);

    expect(screen.getByText(`$ cat ${firstStation.id}.log`)).toBeInTheDocument();
    expect(screen.getByText(firstStation.summary)).toBeInTheDocument();
    expect(screen.getByText(firstStation.summary).closest('[aria-live]')).toHaveAttribute(
      'aria-live',
      'polite',
    );
  });

  it('types the summary when playing', () => {
    vi.useFakeTimers();
    const { container } = render(<StationCard station={firstStation} play />);

    expect(container.querySelector('.sr-only')).toHaveTextContent(firstStation.summary);
    act(() => {
      vi.advanceTimersByTime(TYPING.charMs * Array.from(firstStation.summary).length);
    });
    expect(container.querySelector('.sr-only')).toBeNull();
  });
});

describe('WakeUpVisitor', () => {
  it('waits for the rabbit with motion on', () => {
    render(<WakeUpVisitor end={route.end} arrived={false} animate />);
    expect(screen.queryByText(JOURNEY_TEXT.wakeUp)).toBeNull();
  });

  it('shows at once with reduced motion', () => {
    render(<WakeUpVisitor end={route.end} arrived={false} animate={false} />);
    expect(screen.getByText(JOURNEY_TEXT.wakeUp)).toBeInTheDocument();
  });
});
```

Run: `pnpm vitest run src/features/journey/station src/features/journey/decode`
Expected: PASS.

---

### Task 6: Scroll frame, hook and the section

**Files:**
- Create: `src/features/journey/scroll/journeyStage.types.ts`, `journeyStage.utils.ts`, `useJourneyScroll.ts`
- Create: `src/features/journey/decode/TunnelHeading.tsx`, `src/features/journey/journey.styles.ts`
- Rewrite: `src/features/journey/JourneySection.tsx`, `JourneySection.test.tsx`
- Modify: `src/consts/sections.consts.ts`, `src/config/sectionShell.config.ts`, `src/components/SectionShell/sectionShell.types.ts`, `src/components/SectionShell/heading/SectionHeading.tsx`
- Delete: `src/features/journey/buildPath.ts`, `buildPath.test.ts`, `activeStationIndex.ts`, `activeStationIndex.test.ts`, `useJourneyTimeline.ts`, `useJourneyTimeline.types.ts`, `useJourneyTimeline.utils.ts`, `useJourneyTimeline.utils.test.ts`, `journeyLayout.types.ts`, `JourneyPath.tsx`, root `Station.tsx`, root `StationCard.tsx`

**Interfaces:**
- Consumes: everything from Tasks 1–5, `HANDOFF`, `SectionShell`, `SectionHeading`.
- Produces:
  - `useJourneyScroll(options: JourneyScrollOptions): (index: number) => void`
  - `SECTION_IDS.journey = 'journey'`, `SECTION_HEADINGS.journey`, `SECTION_SHELLS.journey`
  - `SectionHeading` prop `titleContent?: ReactNode`
  - `SectionShellConfig.eyebrowRabbit` optional

- [ ] **Step 1: Delete the old Journey files**

```bash
git rm src/features/journey/buildPath.ts src/features/journey/buildPath.test.ts \
  src/features/journey/activeStationIndex.ts src/features/journey/activeStationIndex.test.ts \
  src/features/journey/useJourneyTimeline.ts src/features/journey/useJourneyTimeline.types.ts \
  src/features/journey/useJourneyTimeline.utils.ts src/features/journey/useJourneyTimeline.utils.test.ts \
  src/features/journey/journeyLayout.types.ts src/features/journey/JourneyPath.tsx \
  src/features/journey/Station.tsx src/features/journey/StationCard.tsx
```

(`git rm` only stages deletions. That's fine: nothing gets committed before Task 8.)

- [ ] **Step 2: Heading content and shell entry**

`src/consts/sections.consts.ts`: add `journey: 'journey'` to `SECTION_IDS`, and to `SECTION_HEADINGS`:

```ts
  journey: {
    id: 'journey-title',
    eyebrow: '// my journey',
    title: 'DECODE MY CAREER PATH',
  },
```

`src/components/SectionShell/sectionShell.types.ts`: change `eyebrowRabbit: EyebrowRabbit;` to

```ts
  /** Omit when the section's real rabbit sits next to the heading (Journey). */
  eyebrowRabbit?: EyebrowRabbit;
```

`src/components/SectionShell/heading/SectionHeading.tsx`: add `titleContent?: ReactNode;` to the props (doc: `/** Replaces the plain title text, e.g. Journey's tunnel letters. Keep `title` for the id/label. */`), import `type ReactNode` from `react`, destructure it, and render `{titleContent ?? title}` inside the `<h2>`.

`src/config/sectionShell.config.ts`: import `JOURNEY_FADE` from `@/config/journey.config` and add:

```ts
  journey: {
    sectionId: SECTION_IDS.journey,
    heading: SECTION_HEADINGS.journey,
    // Journey draws its heading over the route so the rabbit can tunnel under it.
    headingPlacement: HEADING_PLACEMENT.section,
    rainRabbit: RAIN_RABBIT.both,
    fade: JOURNEY_FADE,
  },
```

- [ ] **Step 3: Tunnel heading**

`src/features/journey/decode/TunnelHeading.tsx`:

```tsx
import type { Ref } from 'react';
import { SectionHeading } from '@/components/SectionShell';
import { SECTION_HEADINGS } from '@/consts/sections.consts';
import { TunnelTitle } from './TunnelTitle';

interface TunnelHeadingProps {
  lettersRef: Ref<HTMLSpanElement>;
}

/** Section heading on a soft black backing that hides the first segment and the rabbit under it. */
export const TunnelHeading = ({ lettersRef }: TunnelHeadingProps) => {
  const heading = SECTION_HEADINGS.journey;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-6 z-10 flex justify-center">
      <div className="bg-[radial-gradient(closest-side,#000_70%,transparent)] px-10 py-6">
        <SectionHeading
          id={heading.id}
          eyebrow={heading.eyebrow}
          title={heading.title}
          titleContent={<TunnelTitle text={heading.title} lettersRef={lettersRef} />}
        />
      </div>
    </div>
  );
};
```

- [ ] **Step 4: Stage types and frame writes**

`src/features/journey/scroll/journeyStage.types.ts`:

```ts
import type { RefObject } from 'react';
import type { JourneyRoute } from '../route/route.types';
import type { TitleBand } from './journeyScroll.types';

export interface TunnelTitleStage {
  element: HTMLElement;
  letters: HTMLElement[];
  text: string;
  band: TitleBand;
}

/** DOM the scroll frame writes to. */
export interface JourneyStage {
  scene: HTMLElement;
  rabbit: HTMLElement;
  seamRabbit: HTMLElement | null;
  binaries: SVGTextElement[];
  dashes: SVGLineElement[];
  title: TunnelTitleStage | null;
}

/** What the last frame wrote, so the next one only touches what changed. */
export interface FrameState {
  active: number;
  arrived: boolean;
  /** -1 = unknown, so the first frame writes every segment. */
  digits: number[];
  tunnelOn: boolean;
}

export interface FrameCallbacks {
  onActiveChange: (index: number) => void;
  onArrivedChange: (arrived: boolean) => void;
}

export interface JourneyScrollOptions extends FrameCallbacks {
  sceneRef: RefObject<HTMLDivElement | null>;
  rabbitRef: RefObject<HTMLDivElement | null>;
  titleLettersRef: RefObject<HTMLSpanElement | null>;
  route: JourneyRoute;
  enabled: boolean;
}
```

`src/features/journey/scroll/journeyStage.utils.ts`:

```ts
import { HANDOFF } from '@/config/handoff.config';
import { BINARY } from '@/config/journey.config';
import { FALL } from '@/config/rabbit.config';
import { scrambleAround } from '../decode/decode.utils';
import type { JourneyRoute, RouteSegment } from '../route/route.types';
import { binaryDigits, dashStart } from '../route/route.utils';
import { JOURNEY_SELECTORS, NO_STATION } from './journeyScroll.consts';
import type { RabbitPose, TitleBand } from './journeyScroll.types';
import {
  activeStationAtY,
  digitsAtY,
  hasArrived,
  rabbitPose,
  tunnelLetter,
} from './journeyScroll.utils';
import type { FrameCallbacks, FrameState, JourneyStage, TunnelTitleStage } from './journeyStage.types';

/** Title box in scene px, stretched down by the rabbit's height so its body stays hidden too. */
export function measureBand(element: HTMLElement, scene: HTMLElement): TitleBand {
  const box = element.getBoundingClientRect();
  const origin = scene.getBoundingClientRect();

  return {
    top: box.top - origin.top,
    bottom: box.bottom - origin.top + FALL.sizePx,
    left: box.left - origin.left,
    width: box.width,
  };
}

function tunnelStage(element: HTMLElement | null, scene: HTMLElement): TunnelTitleStage | null {
  if (!element) {
    return null;
  }
  const letters = Array.from(element.children).filter(
    (child): child is HTMLElement => child instanceof HTMLElement,
  );

  return { element, letters, text: element.dataset.text ?? '', band: measureBand(element, scene) };
}

export function collectStage(
  scene: HTMLElement,
  rabbit: HTMLElement,
  titleLetters: HTMLElement | null,
): JourneyStage {
  return {
    scene,
    rabbit,
    seamRabbit: document.querySelector<HTMLElement>(HANDOFF.seamRabbitSelector),
    binaries: Array.from(scene.querySelectorAll<SVGTextElement>(JOURNEY_SELECTORS.binary)),
    dashes: Array.from(scene.querySelectorAll<SVGLineElement>(JOURNEY_SELECTORS.dash)),
    title: tunnelStage(titleLetters, scene),
  };
}

export function remeasureTitle(stage: JourneyStage): void {
  if (stage.title) {
    stage.title.band = measureBand(stage.title.element, stage.scene);
  }
}

export function createFrame(route: JourneyRoute): FrameState {
  return { active: NO_STATION, arrived: false, digits: route.segments.map(() => -1), tunnelOn: false };
}

/** The seam rabbit hides the moment the route rabbit takes over, and comes back on scroll up. */
export function setSeamRabbitHidden(seamRabbit: HTMLElement | null, hidden: boolean): void {
  if (seamRabbit) {
    seamRabbit.style.visibility = hidden ? 'hidden' : '';
  }
}

function applyRabbit(rabbit: HTMLElement, pose: RabbitPose): void {
  rabbit.style.opacity = pose.visible ? '1' : '0';
  rabbit.style.transform = `translate(${pose.x}px, ${pose.y}px) scaleX(${pose.facing})`;
}

function applyBinary(
  text: SVGTextElement | undefined,
  dash: SVGLineElement | undefined,
  segment: RouteSegment,
  shown: number,
): void {
  if (!text || !dash) {
    return;
  }
  text.textContent = binaryDigits(shown);
  if (shown > 0) {
    text.setAttribute('textLength', String(shown * BINARY.charPx));
  } else {
    text.removeAttribute('textLength');
  }
  const start = dashStart(segment, shown);
  dash.setAttribute('x1', String(start.x));
  dash.setAttribute('y1', String(start.y));
}

function applyDigits(stage: JourneyStage, route: JourneyRoute, y: number, frame: FrameState): void {
  digitsAtY(route, y).forEach((shown, index) => {
    const segment = route.segments[index];
    if (!segment || frame.digits[index] === shown) {
      return;
    }
    frame.digits[index] = shown;
    applyBinary(stage.binaries[index], stage.dashes[index], segment, shown);
  });
}

function applyTitle(title: TunnelTitleStage | null, pose: RabbitPose, frame: FrameState): void {
  if (!title) {
    return;
  }
  const center = tunnelLetter(title.band, title.letters.length, pose);
  if (center === null && !frame.tunnelOn) {
    return;
  }
  frame.tunnelOn = center !== null;
  const chars = scrambleAround(title.text, center, Math.random);
  title.letters.forEach((letter, index) => {
    const char = chars[index] ?? '';
    if (letter.textContent !== char) {
      letter.textContent = char;
    }
  });
}

function reportStation(
  route: JourneyRoute,
  y: number,
  frame: FrameState,
  callbacks: FrameCallbacks,
): void {
  const active = activeStationAtY(route, y);
  if (active !== frame.active) {
    frame.active = active;
    callbacks.onActiveChange(active);
  }
  const arrived = hasArrived(route, y);
  if (arrived !== frame.arrived) {
    frame.arrived = arrived;
    callbacks.onArrivedChange(arrived);
  }
}

/** One scroll frame: everything visual goes straight to the DOM; React only hears station/arrival changes. */
export function applyFrame(
  stage: JourneyStage,
  route: JourneyRoute,
  y: number,
  frame: FrameState,
  callbacks: FrameCallbacks,
): void {
  const pose = rabbitPose(route, y, stage.title?.band ?? null);
  applyRabbit(stage.rabbit, pose);
  setSeamRabbitHidden(stage.seamRabbit, y > 0);
  applyDigits(stage, route, y, frame);
  applyTitle(stage.title, pose, frame);
  reportStation(route, y, frame, callbacks);
}
```

Run `pnpm lint` on the file after writing it. If it goes over 200 lines, move `applyTitle` into `decode/tunnel.utils.ts`.

- [ ] **Step 5: The hook**

`src/features/journey/scroll/useJourneyScroll.ts`:

```ts
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCallback } from 'react';
import { HANDOFF } from '@/config/handoff.config';
import { stationScrollTop } from './journeyScroll.utils';
import type { JourneyScrollOptions } from './journeyStage.types';
import {
  applyFrame,
  collectStage,
  createFrame,
  remeasureTitle,
  setSeamRabbitHidden,
} from './journeyStage.utils';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Scroll → y on the route (`progress × scene height`), so the rabbit stays on the hand-off line.
 * Returns scrollToStation(index).
 */
export function useJourneyScroll({
  sceneRef,
  rabbitRef,
  titleLettersRef,
  route,
  enabled,
  onActiveChange,
  onArrivedChange,
}: JourneyScrollOptions): (index: number) => void {
  useGSAP(
    () => {
      const scene = sceneRef.current;
      const rabbit = rabbitRef.current;
      if (!enabled || !scene || !rabbit) {
        return;
      }
      const stage = collectStage(scene, rabbit, titleLettersRef.current);
      const frame = createFrame(route);
      const callbacks = { onActiveChange, onArrivedChange };

      const update = (self: ScrollTrigger) => {
        applyFrame(stage, route, self.progress * scene.offsetHeight, frame, callbacks);
      };
      const refresh = (self: ScrollTrigger) => {
        remeasureTitle(stage);
        update(self);
      };

      ScrollTrigger.create({
        trigger: scene,
        start: `top ${HANDOFF.line}`,
        end: `bottom ${HANDOFF.line}`,
        onUpdate: update,
        onRefresh: refresh,
      });

      return () => {
        setSeamRabbitHidden(stage.seamRabbit, false);
      };
    },
    {
      scope: sceneRef,
      dependencies: [route, enabled, onActiveChange, onArrivedChange],
      revertOnUpdate: true,
    },
  );

  return useCallback(
    (index: number) => {
      const scene = sceneRef.current;
      const point = route.points[index];
      if (!scene || !point) {
        return;
      }
      const sceneTop = scene.getBoundingClientRect().top + window.scrollY;
      const top = stationScrollTop(sceneTop, point, window.innerHeight);
      window.scrollTo({ top, behavior: 'smooth' });
    },
    [route, sceneRef],
  );
}
```

- [ ] **Step 6: Section styles and section**

`src/features/journey/journey.styles.ts`:

```ts
import type { CSSProperties } from 'react';
import { ROUTE } from '@/config/journey.config';

/** Room under the route so the rabbit can reach the end at mid-screen. */
export const JOURNEY_TAIL_STYLE: CSSProperties = { paddingBottom: `${ROUTE.tailSvh}svh` };
```

`src/features/journey/JourneySection.tsx`:

```tsx
import { useMemo, useRef, useState } from 'react';
import { SectionShell } from '@/components/SectionShell';
import { DESKTOP_QUERY } from '@/config/breakpoints.config';
import { STATION_LAYOUT } from '@/config/journey.config';
import { SECTION_SHELLS } from '@/config/sectionShell.config';
import { journey } from '@/content/journey';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useWindowSize } from '@/hooks/useWindowSize';
import { TunnelHeading } from './decode/TunnelHeading';
import { WakeUpVisitor } from './ending/WakeUpVisitor';
import { JOURNEY_TAIL_STYLE } from './journey.styles';
import { RouteLines } from './path/RouteLines';
import { RouteRabbit } from './path/RouteRabbit';
import { buildRoute } from './route/buildRoute';
import { NO_STATION } from './scroll/journeyScroll.consts';
import { useJourneyScroll } from './scroll/useJourneyScroll';
import { CARD_PLACEMENT } from './station/station.consts';
import { cardPlacement, cardPosition } from './station/station.utils';
import { StationCard } from './station/StationCard';
import { StationList } from './station/StationList';

export const JourneySection = () => {
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const reducedMotion = usePrefersReducedMotion();
  const { width } = useWindowSize();
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const rabbitRef = useRef<HTMLDivElement>(null);
  const titleLettersRef = useRef<HTMLSpanElement>(null);
  const [activeIndex, setActiveIndex] = useState<number>(NO_STATION);
  const [arrived, setArrived] = useState(false);

  const route = useMemo(() => buildRoute({ slots: STATION_LAYOUT, viewportWidth: width }), [width]);
  const scrollToStation = useJourneyScroll({
    sceneRef,
    rabbitRef,
    titleLettersRef,
    route,
    enabled: !reducedMotion,
    onActiveChange: setActiveIndex,
    onArrivedChange: setArrived,
  });

  // Reduced motion has no scroll-driven station: show the first until one is clicked.
  const shownIndex = reducedMotion ? Math.max(activeIndex, 0) : activeIndex;
  const activeStation = journey[shownIndex];
  const activePoint = route.points[shownIndex];
  const besideAllowed = isDesktop && !reducedMotion && activePoint !== undefined;
  const placement = besideAllowed ? cardPlacement(activePoint, route.width, width) : CARD_PLACEMENT.dock;
  const besideCard = placement !== CARD_PLACEMENT.dock && activePoint ? activeStation : undefined;
  const dockedCard = placement === CARD_PLACEMENT.dock ? activeStation : undefined;
  const selectStation = reducedMotion ? setActiveIndex : scrollToStation;
  const sceneSize = { width: route.width, height: route.height };

  return (
    <SectionShell config={SECTION_SHELLS.journey} sectionRef={sectionRef} fadeRefs={[contentRef]}>
      <div ref={contentRef} className="relative" style={JOURNEY_TAIL_STYLE}>
        <div ref={sceneRef} className="relative mx-auto" style={sceneSize}>
          <RouteLines route={route} fullyVisited={reducedMotion} />
          <TunnelHeading lettersRef={titleLettersRef} />
          <StationList
            route={route}
            isDesktop={isDesktop}
            activeIndex={shownIndex}
            animate={!reducedMotion}
            onSelect={selectStation}
          />
          <WakeUpVisitor end={route.end} arrived={arrived} animate={!reducedMotion} />
          <RouteRabbit rabbitRef={rabbitRef} restAt={reducedMotion ? route.end : null} />
          {besideCard && activePoint ? (
            <StationCard
              key={besideCard.id}
              station={besideCard}
              play={!reducedMotion}
              className="absolute -translate-y-1/2"
              style={cardPosition(activePoint, placement, route.width)}
            />
          ) : null}
        </div>
        {dockedCard ? (
          <StationCard
            key={dockedCard.id}
            station={dockedCard}
            play={!reducedMotion}
            className="sticky bottom-4 mx-4 max-w-sm sm:mx-auto"
          />
        ) : null}
      </div>
    </SectionShell>
  );
};
```

- [ ] **Step 7: Rewrite the section test**

`src/features/journey/JourneySection.test.tsx`:

```tsx
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { JOURNEY_TEXT } from '@/consts/journey.consts';
import { journey } from '@/content/journey';
import { JourneySection } from './JourneySection';

function stationButtons() {
  return within(screen.getByRole('list', { name: 'Career milestones' })).getAllByRole('button');
}

// Test setup defaults to reduced motion: static route, no GSAP.
describe('JourneySection (reduced motion)', () => {
  it('renders the shell heading', () => {
    render(<JourneySection />);
    expect(
      screen.getByRole('heading', { level: 2, name: 'DECODE MY CAREER PATH' }),
    ).toBeInTheDocument();
    expect(screen.getByText('// my journey')).toBeInTheDocument();
  });

  it('is a labelled section tagged for the rain rabbit', () => {
    const { container } = render(<JourneySection />);
    const section = container.querySelector('section');

    expect(section).toHaveAttribute('id', 'journey');
    expect(section).toHaveAttribute('aria-labelledby', 'journey-title');
    expect(section).not.toHaveClass('isolate');
  });

  it('lists every station and shows the first one in the docked card', () => {
    const firstStation = journey[0];
    render(<JourneySection />);

    expect(stationButtons()).toHaveLength(journey.length);
    expect(stationButtons()[0]).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText(firstStation?.summary ?? '')).toBeInTheDocument();
  });

  it('selects a station on click', async () => {
    const user = userEvent.setup();
    const lastStation = journey.at(-1);
    render(<JourneySection />);
    const lastButton = stationButtons().at(-1);
    if (!lastButton || !lastStation) {
      throw new Error('journey content is empty');
    }

    await user.click(lastButton);

    expect(lastButton).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText(lastStation.summary)).toBeInTheDocument();
  });

  it('shows the whole route as binary, the resting rabbit and the ending', () => {
    const { container } = render(<JourneySection />);
    const texts = Array.from(container.querySelectorAll('[data-binary]'));

    expect(texts.some((text) => (text.textContent ?? '').length > 0)).toBe(true);
    expect(container.querySelector('[data-route-rabbit]')).toHaveStyle({ opacity: '1' });
    expect(screen.getByText(JOURNEY_TEXT.wakeUp)).toBeInTheDocument();
  });
});
```

- [ ] **Step 8: Run the full checks**

Run: `pnpm lint && pnpm typecheck && pnpm test`
Expected: all PASS. If `SectionShell.test.tsx` or `sectionShell` typing complains about `eyebrowRabbit`, it's because it's optional now. `SectionHeading` already accepts `rabbit?: EyebrowRabbit`, so `rabbit={config.eyebrowRabbit}` type-checks.

---

### Task 7: Seam hand-off, page and rules

**Files:**
- Modify: `src/config/rabbit.config.ts`
- Modify: `e2e/rabbitHole.spec.ts`
- Rewrite: `e2e/journey.spec.ts`
- Confirm: `src/pages/HomePage.tsx` (Michael's uncommitted change already renders `<JourneySection />` after the land seam)
- Modify: `CLAUDE.md`, `.claude/rules/react-ui.md`

**Interfaces:**
- Consumes: `HANDOFF`.

- [ ] **Step 1: Land seam ends on the hand-off line**

`src/config/rabbit.config.ts`: import `HANDOFF` from `./handoff.config`, and replace `SEAM_RANGE` and its comment:

```ts
/**
 * ScrollTrigger range per seam kind. A fall starts once the seam is 20% up the screen and runs until its
 * bottom is 20% from the top. The landing seam starts as soon as it enters (so the landing isn't rushed) and
 * ends when its bottom, which is Journey's top, reaches the hand-off line. Journey's rabbit takes over there.
 */
export const SEAM_RANGE = {
  fall: { start: 'top 80%', end: 'bottom 20%' },
  land: { start: 'top bottom', end: `bottom ${HANDOFF.line}` },
} as const satisfies Record<SeamKind, { start: string; end: string }>;
```

- [ ] **Step 2: Update the landing e2e**

In `e2e/rabbitHole.spec.ts`, replace the test `'the rabbit lands at the bottom of the last seam and stays'` with:

```ts
test('the rabbit lands at the bottom of the land seam on the hand-off line', async ({ page }) => {
  await page.goto('/');
  const seam = page.locator('[data-seam="land"]');
  await seam.waitFor({ state: 'attached' });
  // Seam bottom one px above mid-screen: landing done, Journey's route not started yet.
  await page.evaluate(() => {
    const element = document.querySelector<HTMLElement>('[data-seam="land"]');
    if (!element) {
      throw new Error('no land seam');
    }
    const bottom = element.getBoundingClientRect().bottom + window.scrollY;
    window.scrollTo(0, bottom - window.innerHeight * 0.5 - 1);
  });
  const rabbit = page.locator('[data-seam="land"] [data-falling-rabbit]');
  await expect.poll(() => opacityOf(page, '[data-seam="land"] [data-falling-rabbit]')).toBeGreaterThan(0.99);
  const seamBox = await seam.boundingBox();
  const rabbitBox = await rabbit.boundingBox();
  const rabbitBottom = (rabbitBox?.y ?? 0) + (rabbitBox?.height ?? 0);
  const seamBottom = (seamBox?.y ?? 0) + (seamBox?.height ?? 0);
  expect(Math.abs(rabbitBottom - seamBottom)).toBeLessThan(4);
});
```

- [ ] **Step 3: Rewrite the Journey e2e**

`e2e/journey.spec.ts` (keep the `not found` block exactly as it is):

```ts
import { expect, test, type Page } from '@playwright/test';

function stations(page: Page) {
  return page.getByRole('list', { name: 'Career milestones' }).getByRole('button');
}

test.describe('journey', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('shows the heading', async ({ page }) => {
    await page.goto('/');
    await page.locator('#journey').scrollIntoViewIfNeeded();
    await expect(page.getByRole('heading', { level: 2, name: 'DECODE MY CAREER PATH' })).toBeVisible();
  });

  test('walking to station 4 turns passed segments into binary', async ({ page }) => {
    await page.goto('/');
    await page.locator('#journey').scrollIntoViewIfNeeded();
    const fourth = stations(page).nth(3);
    await fourth.click();
    await expect(fourth).toHaveAttribute('aria-current', 'step', { timeout: 10_000 });

    const binaries = page.locator('#journey [data-binary]');
    for (const index of [0, 1, 2, 3]) {
      await expect(binaries.nth(index)).not.toHaveText('');
    }
    await expect(binaries.nth(5)).toHaveText('');
    await expect(page.getByText('$ cat coding-academy.log')).toBeVisible();
  });

  test('only one rabbit after the hand-off', async ({ page }) => {
    await page.goto('/');
    await page.locator('#journey').scrollIntoViewIfNeeded();
    await stations(page).nth(1).click();
    await expect(stations(page).nth(1)).toHaveAttribute('aria-current', 'step', { timeout: 10_000 });

    await expect(page.locator('[data-seam="land"] [data-falling-rabbit]')).toHaveCSS('visibility', 'hidden');
    await expect(page.locator('[data-route-rabbit]')).toHaveCSS('opacity', '1');
  });
});

test.describe('journey with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('shows the whole route, the first card and the ending', async ({ page }) => {
    await page.goto('/');
    await page.locator('#journey').scrollIntoViewIfNeeded();
    await expect(page.getByRole('heading', { level: 2, name: 'DECODE MY CAREER PATH' })).toBeVisible();
    await expect(page.locator('#journey [data-binary]').first()).not.toHaveText('');
    await expect(page.getByText('wake up, Visitor…')).toBeAttached();
    await expect(stations(page).first()).toHaveAttribute('aria-current', 'step');
  });
});
```

The 4th button (`nth(3)`) is `coding-academy` (`src/content/journey.ts` order: ben-gurion, intel, storyball, coding-academy, …).

- [ ] **Step 4: Rules and docs**

`CLAUDE.md`: in the intro paragraph, replace `A scroll-driven "My Evolution" journey is hidden until it is reworked.` with `Then "Decode my career path": a straight-line route down the page where the landed rabbit walks from station to station and the path it passed turns into binary.` Replace `landing in the last one` with `landing in the seam before Journey, where the route rabbit takes over`.

`.claude/rules/react-ui.md`, SectionShell step 3: replace `and the one \`kind="land"\` seam stays last on the page (move it when adding a section at the end)` with `and the one \`kind="land"\` seam sits right before Journey, which picks the rabbit up at \`HANDOFF.line\` (\`src/config/handoff.config.ts\`). Sections after Journey get \`fall\` seams`.

- [ ] **Step 5: Full verification**

Run: `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e`
Expected: all PASS, axe scan clean.

---

### Task 8: Look at it, mobile check, show Michael, commit

- [ ] **Step 1:** `pnpm dev`, open the page, and scroll from Stack Invaders through the land seam to the end of Journey, on desktop (1440) and at 1024 (docked card). Check:
  - one rabbit through the hand-off
  - the rabbit hides under the title and the letters scramble
  - binary types behind the rabbit; dashes are dim dot-dash ahead
  - stations decode, the card types, and `wake up, Visitor…` types at the end
  - scrolling back up reverses everything and the seam rabbit comes back
  - reduced motion (DevTools → Rendering → emulate) shows the static result
- [ ] **Step 2:** Run the `mobile-check` skill (`pnpm test:mobile`, all 5 phones incl. Fold 5 344px) and look at every screenshot: route fits, labels don't clip, title readable, docked card never covers the active node.
- [ ] **Step 3:** Show Michael (dev server or screenshots). Iterate on his feedback locally. **Do not commit before he approves.**
- [ ] **Step 4:** After approval, check the diff against `CLAUDE.md` and `.claude/rules/` (workflow step 6), then stage explicit paths only:

```bash
git add src/features/journey src/config/journey.config.ts src/config/handoff.config.ts \
  src/config/rabbit.config.ts src/config/sectionShell.config.ts src/consts/sections.consts.ts \
  src/consts/journey.consts.ts src/types/journey.types.ts src/components/TerminalCursor.tsx \
  src/components/SectionShell/sectionShell.types.ts src/components/SectionShell/heading/SectionHeading.tsx \
  src/features/bulletTime/terminal/TerminalLine.tsx src/index.css \
  e2e/journey.spec.ts e2e/rabbitHole.spec.ts CLAUDE.md .claude/rules/react-ui.md \
  docs/superpowers/plans/2026-12-06-journey-rewrite.md
git add src/pages/HomePage.tsx   # only with Michael's OK: it's his change
git commit -m "feat: journey rewrite: straight binary route with the landed rabbit"
```

- [ ] **Step 5:** Push and open the PR (`workflow.md` format). Never merge.
