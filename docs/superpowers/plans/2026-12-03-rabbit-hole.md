# Rabbit Hole Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The Home rabbit keeps going down the page: it falls through black seams between sections, shows up rarely in the rain, and peeks/hops in section eyebrows. Content sections move onto a shared config-driven `SectionShell`.

**Architecture:** `SectionShell` owns the `<section>`, heading (+ eyebrow rabbit), scroll-out veil and the `data-rain-rabbit` tag. `RabbitSeam` is a sibling block between sections, scrubbed by one ScrollTrigger through pure pose functions. The rain rabbit is a small module inside the existing `startRain` loop, drawn on the same canvas.

**Tech Stack:** React 19, TypeScript strict, Tailwind 4, GSAP + `@gsap/react` (ScrollTrigger), lucide-react 1.77.0, Vitest + Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-03-rabbit-hole-design.md`

## Global Constraints

- Repo rules in `CLAUDE.md` and `.claude/rules/*` apply to every task. In particular:
  - Braces always, a blank line before `return`, no inline logic in `return`.
  - JSX = arrow consts; utils/hooks = function declarations.
  - No magic strings: use `as const` sets. No magic numbers: put them in `.config.ts`.
  - Types go in `.types.ts`. Files ≤ 200 lines, tests ≤ 300.
- **No commits until Michael has seen the result in the browser** (`workflow.md` step 5). Tasks end with a green checkpoint, not a commit. Task 9 commits after approval. Never `git add -A`: stage explicit paths.
- No rabbit on the Home → Bullet Time seam. No rain rabbits on Home.
- Rabbit art = lucide `Rabbit` only.
- Everything rabbit-related is `aria-hidden="true"`. `pnpm test:e2e` axe stays clean.
- Reduced motion: no fall, no trail, no rain rabbits; eyebrows show their end state; seams shrink.
- The rain stays one fixed canvas at `-z-10`. Sections never get `isolate` or an opaque background. A `filter` goes only on elements that don't contain `-z-20` images.
- Every design change gets checked on all 5 phones (`mobile-check` skill).

---

## File map

| File | Status | Responsibility |
| --- | --- | --- |
| `src/consts/rabbit.consts.ts` | new | `SEAM_KIND`, `RAIN_RABBIT`, `EYEBROW_RABBIT`, `EYEBROW_STATE`, `HEADING_PLACEMENT`, `GUTTER_SIDE`, lucide rabbit path data |
| `src/types/rabbit.types.ts` | new | unions derived from those sets |
| `src/config/rabbit.config.ts` | new | all rabbit tuning |
| `src/config/sectionShell.config.ts` | new | `SECTION_SHELLS` |
| `src/config/matrixRain.config.ts` | modify | `rabbitSelector` |
| `src/config/stackInvaders.config.ts` | modify | `STACK_FADE` |
| `src/utils/math.utils.ts` | modify | `easeInOutQuad` |
| `src/components/RabbitSeam/*` | new | seam, falling rabbit, fall hook, pose math |
| `src/components/SectionShell/*` | new | shell, heading (moved), eyebrow rabbits |
| `src/components/SectionHeading.tsx` | delete | moved into `SectionShell/heading/` |
| `src/components/MatrixRain/rainRabbit*.ts`, `drawRainRabbit.ts` | new | rain rabbit |
| `src/components/MatrixRain/startRain.ts` | modify | calls the rain rabbit |
| `src/features/bulletTime/BulletTimeSection.tsx` | modify | uses shell |
| `src/features/stackInvaders/StackInvadersSection.tsx` | modify | uses shell |
| `src/pages/HomePage.tsx` | modify | adds the two seams |
| `e2e/rabbitHole.spec.ts` | new | fall + landing in a real browser |

---

### Task 1: Shared rabbit values and fall math

**Files:**
- Create: `src/consts/rabbit.consts.ts`
- Create: `src/types/rabbit.types.ts`
- Create: `src/config/rabbit.config.ts`
- Create: `src/components/RabbitSeam/rabbitFall.types.ts`
- Create: `src/components/RabbitSeam/rabbitFall.utils.ts`
- Test: `src/components/RabbitSeam/rabbitFall.utils.test.ts`
- Modify: `src/utils/math.utils.ts` (append), `src/utils/math.utils.test.ts` (append)

**Interfaces:**
- Produces:
  - `SEAM_KIND`, `RAIN_RABBIT`, `EYEBROW_RABBIT`, `EYEBROW_STATE`, `HEADING_PLACEMENT`, `GUTTER_SIDE`, `RABBIT_ICON_PATHS`, `RABBIT_ICON_SIZE`
  - types `SeamKind`, `RainRabbitMode`, `RainRabbitShape`, `EyebrowRabbit`, `EyebrowState`, `HeadingPlacement`, `GutterSide`
  - configs `SEAM`, `FALL`, `FALL_TRAIL`, `RABBIT_COLORS`, `EYEBROW_RABBIT_TUNING`, `RAIN_RABBIT_TUNING`
  - `easeInOutQuad(t: number): number`
  - `fallPose(progress: number, kind: SeamKind, viewport: FallViewport): FallPose`
  - `trailPoses(progress: number, kind: SeamKind, viewport: FallViewport): FallPose[]`
  - `TRAIL_GLYPHS: string[]`

- [ ] **Step 1: Write the consts, types and config**

`src/consts/rabbit.consts.ts`:

```ts
/** How a seam's rabbit ends: falls through and out, or lands at the seam's bottom. */
export const SEAM_KIND = { fall: 'fall', land: 'land' } as const;

/** What a section's rain shows: one stream headed by the rabbit, a rabbit outline of glyphs, or either. */
export const RAIN_RABBIT = { glyph: 'glyph', outline: 'outline', both: 'both' } as const;

/** The tiny rabbit in a section's `// eyebrow` line. */
export const EYEBROW_RABBIT = { peek: 'peek', hop: 'hop' } as const;

/** Eyebrow rabbit animation phase: not reached yet, playing once, or still (reduced motion). */
export const EYEBROW_STATE = { hidden: 'hidden', play: 'play', rest: 'rest' } as const;

/** Who renders the heading: the shell (top of the section) or the section itself (custom placement). */
export const HEADING_PLACEMENT = { shell: 'shell', section: 'section' } as const;

export const GUTTER_SIDE = { left: 'left', right: 'right' } as const;

/** lucide-react 1.77.0 `rabbit` icon paths. The package's per-icon types don't export them; recopy on upgrade. */
export const RABBIT_ICON_PATHS = [
  'M13 16a3 3 0 0 1 2.24 5',
  'M18 12h.01',
  'M18 21h-8a4 4 0 0 1-4-4 7 7 0 0 1 7-7h.2L9.6 6.4a1 1 0 1 1 2.8-2.8L15.8 7h.2c3.3 0 6 2.7 6 6v1a2 2 0 0 1-2 2h-1a3 3 0 0 0-3 3',
  'M20 8.54V4a2 2 0 1 0-4 0v3',
  'M7.612 12.524a3 3 0 1 0-1.6 4.3',
] as const;

/** Side of the lucide viewBox the paths are drawn in. */
export const RABBIT_ICON_SIZE = 24;
```

`src/types/rabbit.types.ts`:

```ts
import type {
  EYEBROW_RABBIT,
  EYEBROW_STATE,
  GUTTER_SIDE,
  HEADING_PLACEMENT,
  RAIN_RABBIT,
  SEAM_KIND,
} from '@/consts/rabbit.consts';

type ValueOf<T> = T[keyof T];

export type SeamKind = ValueOf<typeof SEAM_KIND>;
export type RainRabbitMode = ValueOf<typeof RAIN_RABBIT>;
export type RainRabbitShape = Exclude<RainRabbitMode, typeof RAIN_RABBIT.both>;
export type EyebrowRabbit = ValueOf<typeof EYEBROW_RABBIT>;
export type EyebrowState = ValueOf<typeof EYEBROW_STATE>;
export type HeadingPlacement = ValueOf<typeof HEADING_PLACEMENT>;
export type GutterSide = ValueOf<typeof GUTTER_SIDE>;
```

`src/config/rabbit.config.ts`:

```ts
/** Empty black gap between sections where the rabbit falls. */
export const SEAM = {
  heightSvh: 60,
  /** Reduced motion: no fall, so the gap only needs room for a still rabbit. */
  reducedHeightSvh: 12,
  /** ScrollTrigger range: the seam's top entering at the bottom, until its bottom reaches 60% down. */
  start: 'top bottom',
  end: 'bottom 60%',
} as const;

/** The falling rabbit: Alice-style sway plus a tumble. */
export const FALL = {
  sizePx: 48,
  /** Side-to-side swings over one seam. */
  swings: 1.5,
  swayMaxPx: 120,
  /** Sway never wider than this share of the viewport width (a 344px Fold gets ~69px). */
  swayViewportRatio: 0.2,
  turnsDeg: 540,
  /** Opacity ramps over the first and last 1/edgeFade of progress. */
  edgeFade: 6,
  glowPx: 6,
} as const;

/** Katakana trail following the falling rabbit's curve. */
export const FALL_TRAIL = {
  count: 7,
  /** Progress gap between trail glyphs. */
  step: 0.035,
  alphaStart: 0.7,
  alphaStep: 0.09,
  /** On a landing seam the trail fades out from this progress on, at this rate. */
  landFadeFrom: 0.95,
  landFadeRate: 8,
  fontPx: 13,
  rerollMs: 120,
  rerollChance: 0.3,
} as const;

export const RABBIT_COLORS = {
  fall: '#ffffff',
  fallGlow: 'rgb(255 255 255 / 0.7)',
  gray: '#8a8a8a',
} as const;

export const EYEBROW_RABBIT_TUNING = {
  sizePx: 16,
  peekMs: 2400,
  hopMs: 1800,
  /** Px between the eyebrow text's end and the hop rabbit's resting spot. */
  hopGapPx: 6,
} as const;

/** Rare dark-gray rabbits in the section rain. Ranges are [min, max]. */
export const RAIN_RABBIT_TUNING = {
  intervalMs: [25_000, 45_000],
  alpha: 0.55,
  /** Share of the width on each side where rabbits may appear; the centre strip stays clear. */
  gutterRatio: 0.22,
  marginPx: 8,
  /** A tagged section must show at least this many px to host an event. */
  minVisiblePx: 200,
  /** `both` picks outline below this random draw. */
  outlineChance: 0.5,
  leftChance: 0.5,
  glyph: {
    fontPx: 14,
    /** Icon size as a multiple of the font size. */
    iconScale: 1.5,
    strokeWidth: 2,
    speedPxPerMs: 0.2,
    trail: 6,
    trailAlpha: 0.3,
    /** Gives up if the visitor scrolls up and the head never leaves the screen. */
    maxMs: 15_000,
  },
  outline: {
    grid: 18,
    fontPx: 14,
    /** Stroke width (in 24px icon units) used to decide which cells the outline covers. */
    strokeWidth: 2,
    inMs: 1400,
    holdMs: 1200,
    outMs: 1600,
    staggerMs: 80,
    staggerEvery: 7,
    driftRowsPerMs: 0.0006,
    rerollChance: 0.08,
  },
} as const;
```

- [ ] **Step 2: Write the failing tests**

Append to `src/utils/math.utils.test.ts` (and add `easeInOutQuad` to its import):

```ts
describe('easeInOutQuad', () => {
  it('starts at 0, passes 0.5 at the middle and ends at 1', () => {
    expect(easeInOutQuad(0)).toBe(0);
    expect(easeInOutQuad(0.25)).toBe(0.125);
    expect(easeInOutQuad(0.5)).toBe(0.5);
    expect(easeInOutQuad(1)).toBe(1);
  });
});
```

`src/components/RabbitSeam/rabbitFall.utils.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { FALL, FALL_TRAIL } from '@/config/rabbit.config';
import { SEAM_KIND } from '@/consts/rabbit.consts';
import { fallPose, trailPoses } from './rabbitFall.utils';
import type { FallViewport } from './rabbitFall.types';

const DESKTOP: FallViewport = { width: 1280, height: 800, landY: 600 };
const FOLD: FallViewport = { width: 344, height: 882, landY: 700 };
const STEPS = Array.from({ length: 101 }, (_, i) => i / 100);

describe('fallPose', () => {
  it('fall: starts hidden above the viewport', () => {
    const pose = fallPose(0, SEAM_KIND.fall, DESKTOP);
    expect(pose.y).toBe(-FALL.sizePx);
    expect(pose.opacity).toBe(0);
  });

  it('fall: ends hidden below the viewport', () => {
    const pose = fallPose(1, SEAM_KIND.fall, DESKTOP);
    expect(pose.y).toBe(DESKTOP.height + FALL.sizePx);
    expect(pose.opacity).toBe(0);
  });

  it('fall: fully visible and half-tumbled in the middle', () => {
    const pose = fallPose(0.5, SEAM_KIND.fall, DESKTOP);
    expect(pose.opacity).toBe(1);
    expect(pose.rotation).toBe(FALL.turnsDeg / 2);
  });

  it('land: comes to rest upright at the landing spot', () => {
    const pose = fallPose(1, SEAM_KIND.land, DESKTOP);
    expect(pose.y).toBe(DESKTOP.landY);
    expect(pose.x).toBeCloseTo(0);
    expect(pose.rotation).toBe(0);
    expect(pose.opacity).toBe(1);
  });

  it('clamps progress outside 0..1', () => {
    expect(fallPose(1.4, SEAM_KIND.land, DESKTOP)).toEqual(fallPose(1, SEAM_KIND.land, DESKTOP));
  });

  it('never sways wider than 20% of a phone screen', () => {
    const limit = FOLD.width * FALL.swayViewportRatio;
    for (const progress of STEPS) {
      expect(Math.abs(fallPose(progress, SEAM_KIND.fall, FOLD).x)).toBeLessThanOrEqual(limit);
    }
  });

  it('caps the sway on wide screens', () => {
    for (const progress of STEPS) {
      expect(Math.abs(fallPose(progress, SEAM_KIND.fall, DESKTOP).x)).toBeLessThanOrEqual(
        FALL.swayMaxPx,
      );
    }
  });
});

describe('trailPoses', () => {
  it('has one pose per trail glyph', () => {
    expect(trailPoses(0.5, SEAM_KIND.fall, DESKTOP)).toHaveLength(FALL_TRAIL.count);
  });

  it('hides glyphs whose point on the path is not reached yet', () => {
    const poses = trailPoses(FALL_TRAIL.step / 2, SEAM_KIND.fall, DESKTOP);
    expect(poses.every((pose) => pose.opacity === 0)).toBe(true);
  });

  it('follows the rabbit path, centred on the rabbit', () => {
    const [first] = trailPoses(0.5, SEAM_KIND.fall, DESKTOP);
    const behind = fallPose(0.5 - FALL_TRAIL.step, SEAM_KIND.fall, DESKTOP);
    expect(first?.x).toBeCloseTo(behind.x);
    expect(first?.y).toBeCloseTo(behind.y + FALL.sizePx / 2);
  });

  it('fades each glyph more than the one before', () => {
    const poses = trailPoses(0.5, SEAM_KIND.fall, DESKTOP);
    for (let i = 1; i < poses.length; i++) {
      expect(poses[i]?.opacity).toBeLessThan(poses[i - 1]?.opacity ?? 0);
    }
  });

  it('land: the trail is gone at touchdown', () => {
    const poses = trailPoses(1, SEAM_KIND.land, DESKTOP);
    expect(poses.every((pose) => pose.opacity === 0)).toBe(true);
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `pnpm vitest run src/utils/math.utils.test.ts src/components/RabbitSeam`
Expected: FAIL. `easeInOutQuad` is not exported, and `./rabbitFall.utils` can't be resolved.

- [ ] **Step 4: Implement**

Append to `src/utils/math.utils.ts`:

```ts
/** Quadratic ease-in-out over [0, 1]. */
export function easeInOutQuad(t: number): number {
  if (t < 0.5) {
    return 2 * t * t;
  }

  return 1 - (-2 * t + 2) ** 2 / 2;
}
```

`src/components/RabbitSeam/rabbitFall.types.ts`:

```ts
import type { RefObject } from 'react';
import type { SeamKind } from '@/types/rabbit.types';

/** Screen-space numbers a pose needs. `landY` = where the landed rabbit's top rests on screen. */
export interface FallViewport {
  width: number;
  height: number;
  landY: number;
}

/** Screen-space position (px, `x` from the centre), rotation (deg) and opacity (0–1). */
export interface FallPose {
  x: number;
  y: number;
  rotation: number;
  opacity: number;
}

export interface RabbitFallOptions {
  seamRef: RefObject<HTMLDivElement | null>;
  rabbitRef: RefObject<HTMLDivElement | null>;
  trailRef: RefObject<HTMLDivElement | null>;
  kind: SeamKind;
  enabled: boolean;
}
```

`src/components/RabbitSeam/rabbitFall.utils.ts`:

```ts
import { FALL, FALL_TRAIL } from '@/config/rabbit.config';
import { MATRIX_RAIN } from '@/config/matrixRain.config';
import { SEAM_KIND } from '@/consts/rabbit.consts';
import type { SeamKind } from '@/types/rabbit.types';
import { clamp, easeInOutQuad } from '@/utils/math.utils';
import type { FallPose, FallViewport } from './rabbitFall.types';

export const TRAIL_GLYPHS = Array.from(MATRIX_RAIN.glyphs);

function swayPx(viewportWidth: number): number {
  return Math.min(FALL.swayMaxPx, viewportWidth * FALL.swayViewportRatio);
}

/**
 * Where the rabbit is at `progress` through its seam. A fall enters above the screen and leaves below;
 * a landing follows the same curve, but sway and spin ease to zero and it stops at `landY`.
 */
export function fallPose(progress: number, kind: SeamKind, viewport: FallViewport): FallPose {
  const p = clamp(progress, 0, 1);
  const eased = easeInOutQuad(p);
  const landing = kind === SEAM_KIND.land;
  const settle = landing ? 1 - eased : 1;
  const endY = landing ? viewport.landY : viewport.height + FALL.sizePx;
  const fadeOut = landing ? 1 : (1 - p) * FALL.edgeFade;
  const x = Math.sin(p * Math.PI * 2 * FALL.swings) * swayPx(viewport.width) * settle;
  const y = -FALL.sizePx + eased * (endY + FALL.sizePx);
  const rotation = (landing ? 1 - eased : eased) * FALL.turnsDeg;
  const opacity = Math.min(1, p * FALL.edgeFade, fadeOut);

  return { x, y, rotation, opacity };
}

function trailPose(
  progress: number,
  index: number,
  kind: SeamKind,
  viewport: FallViewport,
  baseAlpha: number,
): FallPose {
  if (progress <= 0) {
    return { x: 0, y: 0, rotation: 0, opacity: 0 };
  }
  const pose = fallPose(progress, kind, viewport);
  const opacity = baseAlpha * (FALL_TRAIL.alphaStart - index * FALL_TRAIL.alphaStep);

  return { x: pose.x, y: pose.y + FALL.sizePx / 2, rotation: 0, opacity };
}

/** One pose per trail glyph, each a fixed step behind the rabbit on the same curve. */
export function trailPoses(progress: number, kind: SeamKind, viewport: FallViewport): FallPose[] {
  const p = clamp(progress, 0, 1);
  const head = fallPose(p, kind, viewport);
  const landFade =
    kind === SEAM_KIND.land
      ? clamp((FALL_TRAIL.landFadeFrom - p) * FALL_TRAIL.landFadeRate, 0, 1)
      : 1;
  const baseAlpha = head.opacity * landFade;
  const poses = Array.from({ length: FALL_TRAIL.count }, (_, index) =>
    trailPose(p - (index + 1) * FALL_TRAIL.step, index, kind, viewport, baseAlpha),
  );

  return poses;
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `pnpm vitest run src/utils/math.utils.test.ts src/components/RabbitSeam`
Expected: PASS.

- [ ] **Step 6: Checkpoint**

Run: `pnpm lint && pnpm typecheck`
Expected: both clean. Do not commit.

---

### Task 2: `RabbitSeam` on the page

**Files:**
- Modify: `src/components/RabbitSeam/rabbitFall.utils.ts` (append DOM helpers + styles)
- Create: `src/components/RabbitSeam/useRabbitFall.ts`
- Create: `src/components/RabbitSeam/FallingRabbit.tsx`
- Create: `src/components/RabbitSeam/RabbitSeam.tsx`
- Create: `src/components/RabbitSeam/index.ts`
- Test: `src/components/RabbitSeam/RabbitSeam.test.tsx`
- Modify: `src/pages/HomePage.tsx`
- Create: `e2e/rabbitHole.spec.ts`

**Interfaces:**
- Consumes: `fallPose`, `trailPoses`, `TRAIL_GLYPHS`, `FallViewport`, `RabbitFallOptions`, `SEAM`, `FALL`, `FALL_TRAIL`, `RABBIT_COLORS`, `SEAM_KIND` (Task 1)
- Produces: `<RabbitSeam kind={SeamKind} />` and DOM hooks for e2e: `[data-seam="fall"|"land"]`, `[data-falling-rabbit]`, `[data-landed-rabbit]`

- [ ] **Step 1: Write the failing component test**

`src/components/RabbitSeam/RabbitSeam.test.tsx`:

```tsx
import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { FALL_TRAIL } from '@/config/rabbit.config';
import { SEAM_KIND } from '@/consts/rabbit.consts';
import { mockMatchMedia } from '@/test/matchMedia';
import { RabbitSeam } from './RabbitSeam';

describe('RabbitSeam', () => {
  it('is decoration only', () => {
    const { container } = render(<RabbitSeam kind={SEAM_KIND.fall} />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('reduced motion: a fall seam shows no rabbit', () => {
    const { container } = render(<RabbitSeam kind={SEAM_KIND.fall} />);
    expect(container.querySelector('svg')).toBeNull();
  });

  it('reduced motion: a landing seam shows the rabbit sitting still', () => {
    const { container } = render(<RabbitSeam kind={SEAM_KIND.land} />);
    expect(container.querySelector('[data-landed-rabbit]')).not.toBeNull();
    expect(container.querySelector('[data-falling-rabbit]')).toBeNull();
  });

  describe('with motion', () => {
    beforeEach(() => {
      mockMatchMedia([]);
    });

    it('renders the falling rabbit and its glyph trail', () => {
      const { container } = render(<RabbitSeam kind={SEAM_KIND.fall} />);
      expect(container.querySelector('[data-falling-rabbit] svg')).not.toBeNull();
      expect(container.querySelectorAll('[data-trail] span')).toHaveLength(FALL_TRAIL.count);
    });
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `pnpm vitest run src/components/RabbitSeam/RabbitSeam.test.tsx`
Expected: FAIL, because `./RabbitSeam` can't be resolved.

- [ ] **Step 3: Append the DOM helpers and styles to `rabbitFall.utils.ts`**

Add `import type { CSSProperties } from 'react';` and `import { SEAM, RABBIT_COLORS } from '@/config/rabbit.config';` (merge them with the existing config import), and `import { randomGlyph } from '@/utils/random.utils';`. Then append:

```ts
export const FALLING_RABBIT_STYLE: CSSProperties = {
  width: FALL.sizePx,
  height: FALL.sizePx,
  marginLeft: -FALL.sizePx / 2,
  color: RABBIT_COLORS.fall,
  filter: `drop-shadow(0 0 ${FALL.glowPx}px ${RABBIT_COLORS.fallGlow})`,
};

export const TRAIL_GLYPH_STYLE: CSSProperties = {
  fontSize: FALL_TRAIL.fontPx,
  lineHeight: 1,
  marginLeft: -FALL_TRAIL.fontPx / 2,
  color: MATRIX_RAIN.trailColor,
  fontFamily: MATRIX_RAIN.fontFamily,
};

export function seamHeight(reducedMotion: boolean): string {
  const svh = reducedMotion ? SEAM.reducedHeightSvh : SEAM.heightSvh;

  return `${svh}svh`;
}

/** Screen numbers for this frame; the landed rabbit's bottom sits on the seam's bottom. */
export function fallViewport(seam: HTMLElement): FallViewport {
  const { bottom } = seam.getBoundingClientRect();

  return { width: window.innerWidth, height: window.innerHeight, landY: bottom - FALL.sizePx };
}

/** Poses are screen-space; elements are positioned inside the seam, so subtract its top. */
function setPose(element: HTMLElement, pose: FallPose, seamTop: number): void {
  element.style.opacity = String(pose.opacity);
  element.style.transform = `translate(${pose.x}px, ${pose.y - seamTop}px) rotate(${pose.rotation}deg)`;
}

export function applyFall(
  seam: HTMLElement,
  rabbit: HTMLElement,
  trail: readonly HTMLElement[],
  progress: number,
  kind: SeamKind,
): void {
  const viewport = fallViewport(seam);
  const seamTop = seam.getBoundingClientRect().top;
  setPose(rabbit, fallPose(progress, kind, viewport), seamTop);
  trailPoses(progress, kind, viewport).forEach((pose, index) => {
    const glyph = trail[index];
    if (glyph) {
      setPose(glyph, pose, seamTop);
    }
  });
}

export function rerollTrail(trail: readonly HTMLElement[], random: () => number): void {
  for (const glyph of trail) {
    if (random() < FALL_TRAIL.rerollChance) {
      glyph.textContent = randomGlyph(TRAIL_GLYPHS, random);
    }
  }
}
```

The file stays under 200 lines. If it goes over, move `applyFall`, `setPose`, `fallViewport` and `rerollTrail` to `rabbitFall.dom.utils.ts`.

- [ ] **Step 4: Write the hook**

`src/components/RabbitSeam/useRabbitFall.ts`:

```ts
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FALL_TRAIL, SEAM } from '@/config/rabbit.config';
import type { RabbitFallOptions } from './rabbitFall.types';
import { applyFall, rerollTrail } from './rabbitFall.utils';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Scrubs the rabbit and its trail through the seam; trail glyphs re-roll only while it's on screen. */
export function useRabbitFall({ seamRef, rabbitRef, trailRef, kind, enabled }: RabbitFallOptions): void {
  useGSAP(
    () => {
      const seam = seamRef.current;
      const rabbit = rabbitRef.current;
      const trailBox = trailRef.current;
      if (!enabled || !seam || !rabbit || !trailBox) {
        return;
      }
      const trail = Array.from(trailBox.querySelectorAll('span'));
      let rerollId = 0;

      const update = (self: ScrollTrigger) => {
        applyFall(seam, rabbit, trail, self.progress, kind);
      };
      const toggleReroll = (self: ScrollTrigger) => {
        window.clearInterval(rerollId);
        if (self.isActive) {
          rerollId = window.setInterval(() => {
            rerollTrail(trail, Math.random);
          }, FALL_TRAIL.rerollMs);
        }
      };

      ScrollTrigger.create({
        trigger: seam,
        start: SEAM.start,
        end: SEAM.end,
        onUpdate: update,
        onRefresh: update,
        onToggle: toggleReroll,
      });

      return () => {
        window.clearInterval(rerollId);
      };
    },
    { scope: seamRef, dependencies: [enabled, kind], revertOnUpdate: true },
  );
}
```

- [ ] **Step 5: Write the components**

`src/components/RabbitSeam/FallingRabbit.tsx`:

```tsx
import { Rabbit } from 'lucide-react';
import { useState, type Ref } from 'react';
import { FALL_TRAIL } from '@/config/rabbit.config';
import { randomGlyphs } from '@/utils/random.utils';
import { FALLING_RABBIT_STYLE, TRAIL_GLYPH_STYLE, TRAIL_GLYPHS } from './rabbitFall.utils';

interface FallingRabbitProps {
  rabbitRef: Ref<HTMLDivElement>;
  trailRef: Ref<HTMLDivElement>;
}

/** Hidden until the fall hook moves it; sits above the section veils (z-20). */
export const FallingRabbit = ({ rabbitRef, trailRef }: FallingRabbitProps) => {
  const [glyphs] = useState(() => randomGlyphs(FALL_TRAIL.count, TRAIL_GLYPHS));

  return (
    <>
      <div ref={trailRef} data-trail className="absolute inset-0 z-30">
        {glyphs.map((glyph, index) => (
          <span key={index} className="absolute top-0 left-1/2 opacity-0" style={TRAIL_GLYPH_STYLE}>
            {glyph}
          </span>
        ))}
      </div>
      <div
        ref={rabbitRef}
        data-falling-rabbit
        className="absolute top-0 left-1/2 z-30 opacity-0 will-change-transform"
        style={FALLING_RABBIT_STYLE}
      >
        <Rabbit className="size-full" />
      </div>
    </>
  );
};
```

`src/components/RabbitSeam/RabbitSeam.tsx`:

```tsx
import { Rabbit } from 'lucide-react';
import { useRef } from 'react';
import { SEAM_KIND } from '@/consts/rabbit.consts';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { SeamKind } from '@/types/rabbit.types';
import { FallingRabbit } from './FallingRabbit';
import { FALLING_RABBIT_STYLE, seamHeight } from './rabbitFall.utils';
import { useRabbitFall } from './useRabbitFall';

interface RabbitSeamProps {
  kind: SeamKind;
}

/** Black gap between two sections where the rabbit falls (or lands). Only rain shows behind it. */
export const RabbitSeam = ({ kind }: RabbitSeamProps) => {
  const seamRef = useRef<HTMLDivElement>(null);
  const rabbitRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const showStill = reducedMotion && kind === SEAM_KIND.land;

  useRabbitFall({ seamRef, rabbitRef, trailRef, kind, enabled: !reducedMotion });

  return (
    <div
      ref={seamRef}
      aria-hidden="true"
      data-seam={kind}
      className="pointer-events-none relative"
      style={{ height: seamHeight(reducedMotion) }}
    >
      {!reducedMotion && <FallingRabbit rabbitRef={rabbitRef} trailRef={trailRef} />}
      {showStill && (
        <div data-landed-rabbit className="absolute bottom-0 left-1/2" style={FALLING_RABBIT_STYLE}>
          <Rabbit className="size-full" />
        </div>
      )}
    </div>
  );
};
```

`src/components/RabbitSeam/index.ts`:

```ts
export { RabbitSeam } from './RabbitSeam';
```

- [ ] **Step 6: Run the component test**

Run: `pnpm vitest run src/components/RabbitSeam`
Expected: PASS.

- [ ] **Step 7: Put the seams on the page**

`src/pages/HomePage.tsx`:

```tsx
import { RabbitSeam } from '@/components/RabbitSeam';
import { profile } from '@/content/profile';
import { SEAM_KIND } from '@/consts/rabbit.consts';
import { BulletTimeSection } from '@/features/bulletTime/BulletTimeSection';
import { HomeSection } from '@/features/home/HomeSection';
// import { JourneySection } from '@/features/journey/JourneySection';
import { StackInvadersSection } from '@/features/stackInvaders/StackInvadersSection';

export const HomePage = () => {
  return (
    <>
      <title>{`${profile.name} · ${profile.headline}`}</title>
      <HomeSection />
      <BulletTimeSection />
      <RabbitSeam kind={SEAM_KIND.fall} />
      <StackInvadersSection />
      <RabbitSeam kind={SEAM_KIND.land} />
      {/* TODO: add Journey Section  */}
      {/* <JourneySection /> */}
    </>
  );
};
```

- [ ] **Step 8: Write the e2e spec**

`e2e/rabbitHole.spec.ts`:

```ts
import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'no-preference' });

/** Scrolls so the seam is at `progress` of its ScrollTrigger range (top at bottom → bottom at 60%). */
async function scrollSeamTo(page: import('@playwright/test').Page, kind: string, progress: number) {
  await page.evaluate(
    ([seamKind, p]) => {
      const seam = document.querySelector<HTMLElement>(`[data-seam="${seamKind}"]`);
      if (!seam) {
        throw new Error(`no ${seamKind} seam`);
      }
      const top = seam.getBoundingClientRect().top + window.scrollY;
      const range = seam.offsetHeight + window.innerHeight * 0.4;
      window.scrollTo(0, top - window.innerHeight + range * Number(p));
    },
    [kind, progress] as const,
  );
}

function opacityOf(page: import('@playwright/test').Page, selector: string) {
  return page.locator(selector).evaluate((el) => Number(getComputedStyle(el).opacity));
}

test('the rabbit is mid-fall in the Neo → Stack seam', async ({ page }) => {
  await page.goto('/');
  await scrollSeamTo(page, 'fall', 0.5);
  await expect
    .poll(() => opacityOf(page, '[data-seam="fall"] [data-falling-rabbit]'))
    .toBeGreaterThan(0.9);
});

test('the rabbit lands at the bottom of the last seam and stays', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    window.scrollTo(0, document.body.scrollHeight);
  });
  const rabbit = page.locator('[data-seam="land"] [data-falling-rabbit]');
  await expect.poll(() => opacityOf(page, '[data-seam="land"] [data-falling-rabbit]')).toBe(1);
  const seamBox = await page.locator('[data-seam="land"]').boundingBox();
  const rabbitBox = await rabbit.boundingBox();
  expect(Math.abs((rabbitBox?.y ?? 0) + (rabbitBox?.height ?? 0) - ((seamBox?.y ?? 0) + (seamBox?.height ?? 0)))).toBeLessThan(4);
});

test('no rabbit seam between Home and Bullet Time', async ({ page }) => {
  await page.goto('/');
  const before = page.locator('#bullet-time').locator('xpath=preceding-sibling::*[1]');
  await expect(before).not.toHaveAttribute('data-seam');
});
```

The landed rabbit is rotated by 0° when it touches down. If the bounding box is off by subpixels, loosen the check to `< 6`.

- [ ] **Step 9: Run everything for this task**

Run: `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e`
Expected: all green, including the new e2e and the existing axe scan.

- [ ] **Step 10: Look at it**

Run `pnpm dev` and scroll through both seams on desktop. Check that:
- the rabbit comes in from the top while Bullet Time fades to black;
- the trail follows the curve;
- in the last seam it lands upright at the bottom.

Do not commit.

---

### Task 3: Eyebrow rabbits in a shared heading

**Files:**
- Create: `src/components/SectionShell/heading/SectionHeading.tsx` (moved from `src/components/SectionHeading.tsx`)
- Delete: `src/components/SectionHeading.tsx`
- Create: `src/components/SectionShell/heading/EyebrowRabbitIcon.tsx`
- Create: `src/components/SectionShell/heading/EyebrowPeek.tsx`
- Create: `src/components/SectionShell/heading/EyebrowHop.tsx`
- Create: `src/components/SectionShell/heading/useEyebrowState.ts`
- Create: `src/components/SectionShell/heading/useHopEnd.ts`
- Create: `src/components/SectionShell/heading/eyebrow.utils.ts`
- Create: `src/components/SectionShell/heading/eyebrowRabbit.css`
- Create: `src/components/SectionShell/index.ts`
- Modify: `src/features/bulletTime/BulletTimeSection.tsx:6`, `src/features/stackInvaders/StackInvadersSection.tsx:2` (import path only)
- Test: `src/components/SectionShell/heading/SectionHeading.test.tsx`

**Interfaces:**
- Consumes: `EYEBROW_RABBIT`, `EYEBROW_STATE`, `EyebrowRabbit`, `EyebrowState`, `EYEBROW_RABBIT_TUNING`, `RABBIT_COLORS` (Task 1)
- Produces: `SectionHeading({ id, eyebrow, title, rabbit?: EyebrowRabbit, className? })` exported from `@/components/SectionShell`, plus `[data-eyebrow-rabbit][data-state]` in the DOM

- [ ] **Step 1: Write the failing test**

`src/components/SectionShell/heading/SectionHeading.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { EYEBROW_RABBIT, EYEBROW_STATE } from '@/consts/rabbit.consts';
import { mockMatchMedia } from '@/test/matchMedia';
import { SectionHeading } from './SectionHeading';

const HEADING = { id: 'demo-title', eyebrow: '// demo', title: 'DEMO TITLE' };

function rabbitState(container: HTMLElement): string | null {
  return container.querySelector('[data-eyebrow-rabbit]')?.getAttribute('data-state') ?? null;
}

describe('SectionHeading', () => {
  it('renders the eyebrow and the h2 with its id', () => {
    render(<SectionHeading {...HEADING} />);
    expect(screen.getByText('// demo')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'DEMO TITLE' })).toHaveAttribute(
      'id',
      'demo-title',
    );
  });

  it('has no rabbit unless asked', () => {
    const { container } = render(<SectionHeading {...HEADING} />);
    expect(container.querySelector('[data-eyebrow-rabbit]')).toBeNull();
  });

  it.each([EYEBROW_RABBIT.peek, EYEBROW_RABBIT.hop])(
    'reduced motion: %s rabbit shows its end state, hidden from screen readers',
    (rabbit) => {
      const { container } = render(<SectionHeading {...HEADING} rabbit={rabbit} />);
      expect(rabbitState(container)).toBe(EYEBROW_STATE.rest);
      expect(container.querySelector('[data-eyebrow-rabbit]')?.closest('[aria-hidden="true"]')).not.toBeNull();
    },
  );

  describe('with motion', () => {
    beforeEach(() => {
      mockMatchMedia([]);
    });

    it.each([EYEBROW_RABBIT.peek, EYEBROW_RABBIT.hop])(
      '%s rabbit plays once the heading is in view',
      (rabbit) => {
        const { container } = render(<SectionHeading {...HEADING} rabbit={rabbit} />);
        expect(rabbitState(container)).toBe(EYEBROW_STATE.play);
      },
    );
  });
});
```

`useInView` reports "visible" in jsdom, because jsdom has no IntersectionObserver. That's why motion goes straight to `play`.

- [ ] **Step 2: Run to verify it fails**

Run: `pnpm vitest run src/components/SectionShell`
Expected: FAIL, because `./SectionHeading` can't be resolved.

- [ ] **Step 3: Write the hooks and utils**

`src/components/SectionShell/heading/useEyebrowState.ts`:

```ts
import { useState, type RefObject } from 'react';
import { EYEBROW_STATE } from '@/consts/rabbit.consts';
import { useInView } from '@/hooks/useInView';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { EyebrowState } from '@/types/rabbit.types';

/** `play` from the first time the eyebrow is on screen (and stays played); `rest` under reduced motion. */
export function useEyebrowState(ref: RefObject<Element | null>): EyebrowState {
  const reducedMotion = usePrefersReducedMotion();
  const inView = useInView(ref);
  const [played, setPlayed] = useState(false);

  if (inView && !played) {
    setPlayed(true);
  }
  if (reducedMotion) {
    return EYEBROW_STATE.rest;
  }
  const state = played ? EYEBROW_STATE.play : EYEBROW_STATE.hidden;

  return state;
}
```

`src/components/SectionShell/heading/useHopEnd.ts`:

```ts
import { useLayoutEffect, type RefObject } from 'react';
import { EYEBROW_RABBIT_TUNING } from '@/config/rabbit.config';

/** Sets `--hop-end` to just past the eyebrow text, so the hop ends sitting after the last letter. */
export function useHopEnd(ref: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const rabbit = ref.current;
    const line = rabbit?.parentElement;
    if (!rabbit || !line) {
      return;
    }
    rabbit.style.setProperty('--hop-end', `${line.offsetWidth + EYEBROW_RABBIT_TUNING.hopGapPx}px`);
  }, [ref]);
}
```

`src/components/SectionShell/heading/eyebrow.utils.ts`:

```ts
import type { CSSProperties } from 'react';
import { EYEBROW_RABBIT_TUNING, RABBIT_COLORS } from '@/config/rabbit.config';

const { sizePx, peekMs, hopMs } = EYEBROW_RABBIT_TUNING;

export const EYEBROW_RABBIT_STYLE = {
  width: sizePx,
  height: sizePx,
  color: RABBIT_COLORS.gray,
  '--eyebrow-peek-ms': `${peekMs}ms`,
  '--eyebrow-hop-ms': `${hopMs}ms`,
} as CSSProperties;
```

- [ ] **Step 4: Write the CSS**

`src/components/SectionShell/heading/eyebrowRabbit.css`:

```css
/* Animation shapes for the eyebrow rabbits; timing comes from EYEBROW_RABBIT_TUNING via CSS vars. */
.eyebrow-peek-slot {
  display: inline-block;
  flex: none;
  overflow: hidden;
  vertical-align: middle;
}
.eyebrow-peek[data-state='hidden'] {
  transform: translateY(100%);
}
.eyebrow-peek[data-state='play'] {
  animation: eyebrow-peek var(--eyebrow-peek-ms) ease-out forwards;
}
.eyebrow-peek[data-state='rest'] {
  transform: translateY(35%);
}
@keyframes eyebrow-peek {
  0% { transform: translateY(100%); }
  30%, 55% { transform: translateY(0); }
  70% { transform: translateY(100%); }
  85%, 100% { transform: translateY(35%); }
}

.eyebrow-hop {
  position: absolute;
  top: 0;
  left: 0;
}
.eyebrow-hop[data-state='hidden'] {
  opacity: 0;
}
.eyebrow-hop[data-state='play'] {
  animation: eyebrow-hop var(--eyebrow-hop-ms) ease-in-out forwards;
}
.eyebrow-hop[data-state='rest'] {
  transform: translateX(var(--hop-end));
}
@keyframes eyebrow-hop {
  0% { opacity: 0; transform: translate(-30px, 8px); }
  10% { opacity: 1; transform: translate(-20px, 0); }
  25% { transform: translate(calc(var(--hop-end) * 0.1), -10px); }
  40% { transform: translate(calc(var(--hop-end) * 0.25), 0); }
  55% { transform: translate(calc(var(--hop-end) * 0.45), -10px); }
  70% { transform: translate(calc(var(--hop-end) * 0.65), 0); }
  85% { transform: translate(calc(var(--hop-end) * 0.85), -8px); }
  100% { opacity: 1; transform: translate(var(--hop-end), 0); }
}
```

- [ ] **Step 5: Write the components**

`src/components/SectionShell/heading/EyebrowPeek.tsx`:

```tsx
import { Rabbit } from 'lucide-react';
import { useRef } from 'react';
import { EYEBROW_RABBIT_STYLE } from './eyebrow.utils';
import { useEyebrowState } from './useEyebrowState';

/** Pops up at the end of the eyebrow, ducks, and leaves its ears showing. */
export const EyebrowPeek = () => {
  const ref = useRef<HTMLSpanElement>(null);
  const state = useEyebrowState(ref);

  return (
    <span ref={ref} aria-hidden="true" className="eyebrow-peek-slot" style={EYEBROW_RABBIT_STYLE}>
      <span data-eyebrow-rabbit data-state={state} className="eyebrow-peek block size-full">
        <Rabbit className="size-full" />
      </span>
    </span>
  );
};
```

`src/components/SectionShell/heading/EyebrowHop.tsx`:

```tsx
import { Rabbit } from 'lucide-react';
import { useRef } from 'react';
import { EYEBROW_RABBIT_STYLE } from './eyebrow.utils';
import { useEyebrowState } from './useEyebrowState';
import { useHopEnd } from './useHopEnd';

/** Hops along the eyebrow text, left to right, and sits after the last letter. */
export const EyebrowHop = () => {
  const ref = useRef<HTMLSpanElement>(null);
  const state = useEyebrowState(ref);
  useHopEnd(ref);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-eyebrow-rabbit
      data-state={state}
      className="eyebrow-hop"
      style={EYEBROW_RABBIT_STYLE}
    >
      <Rabbit className="size-full" />
    </span>
  );
};
```

`src/components/SectionShell/heading/EyebrowRabbitIcon.tsx`:

```tsx
import { EYEBROW_RABBIT } from '@/consts/rabbit.consts';
import type { EyebrowRabbit } from '@/types/rabbit.types';
import { EyebrowHop } from './EyebrowHop';
import { EyebrowPeek } from './EyebrowPeek';

interface EyebrowRabbitIconProps {
  kind: EyebrowRabbit;
}

export const EyebrowRabbitIcon = ({ kind }: EyebrowRabbitIconProps) => {
  if (kind === EYEBROW_RABBIT.peek) {
    return <EyebrowPeek />;
  }

  return <EyebrowHop />;
};
```

`src/components/SectionShell/heading/SectionHeading.tsx`: copy the current `src/components/SectionHeading.tsx`, keeping its exact classes, and add the rabbit:

```tsx
import { cn } from '@/lib/utils';
import type { EyebrowRabbit } from '@/types/rabbit.types';
import { EyebrowRabbitIcon } from './EyebrowRabbitIcon';
import './eyebrowRabbit.css';

interface SectionHeadingProps {
  id: string;
  eyebrow: string;
  title: string;
  rabbit?: EyebrowRabbit;
  className?: string;
}

/** Dim `// eyebrow` line (with an optional tiny rabbit) over a glowing terminal title. */
export const SectionHeading = ({ id, eyebrow, title, rabbit, className }: SectionHeadingProps) => {
  return (
    <header className={cn('flex flex-col items-center', className)}>
      <p className="relative inline-flex items-center gap-1.5 text-[11px] tracking-[0.3em] text-[#00ff41]/80">
        <span>{eyebrow}</span>
        {rabbit && <EyebrowRabbitIcon kind={rabbit} />}
      </p>
      <h2
        id={id}
        className="font-terminal text-center text-xl tracking-wider text-[#00ff41] [text-shadow:0_0_10px_#00ff41] md:text-3xl"
      >
        {title}
      </h2>
    </header>
  );
};
```

If `main` has changed `SectionHeading`'s colors by now (the green-palette PR), keep `main`'s classes and only add the rabbit.

`src/components/SectionShell/index.ts`:

```ts
export { SectionHeading } from './heading/SectionHeading';
```

Delete `src/components/SectionHeading.tsx`. In both section files, change `import { SectionHeading } from '@/components/SectionHeading';` to `import { SectionHeading } from '@/components/SectionShell';`.

- [ ] **Step 6: Run tests**

Run: `pnpm vitest run src/components/SectionShell src/features`
Expected: PASS. The existing section tests are untouched.

- [ ] **Step 7: Checkpoint**

Run: `pnpm lint && pnpm typecheck`
Expected: clean. Do not commit.

---

### Task 4: `SectionShell` + Stack Invaders on it

**Files:**
- Create: `src/components/SectionShell/SectionShell.tsx`
- Create: `src/components/SectionShell/sectionShell.types.ts`
- Modify: `src/components/SectionShell/index.ts`
- Create: `src/config/sectionShell.config.ts`
- Modify: `src/config/stackInvaders.config.ts` (append `STACK_FADE`)
- Modify: `src/features/stackInvaders/StackInvadersSection.tsx`
- Test: `src/components/SectionShell/SectionShell.test.tsx`
- Modify: `src/features/stackInvaders/StackInvadersSection.test.tsx` (one test)

**Interfaces:**
- Consumes: `SectionHeading` (Task 3), `useScrollFade` + `ScrollFadeConfig` (existing, `src/hooks/useScrollFade*`), `BULLET_FADE` (`src/config/bulletTime.config.ts`), consts/types (Task 1)
- Produces:
  - `SectionShell({ config: SectionShellConfig, sectionRef: RefObject<HTMLElement | null>, fadeRefs: readonly RefObject<HTMLElement | null>[], className?: string, children: ReactNode })`
  - `SECTION_SHELLS.bulletTime`, `SECTION_SHELLS.stackInvaders`, `STACK_FADE`

- [ ] **Step 1: Types and config**

`src/components/SectionShell/sectionShell.types.ts`:

```ts
import type { ScrollFadeConfig } from '@/hooks/useScrollFade.types';
import type { EyebrowRabbit, HeadingPlacement, RainRabbitMode } from '@/types/rabbit.types';

export interface SectionHeadingContent {
  id: string;
  eyebrow: string;
  title: string;
}

/** Everything a content section shares: one entry per section in `SECTION_SHELLS`. */
export interface SectionShellConfig {
  sectionId: string;
  heading: SectionHeadingContent;
  headingPlacement: HeadingPlacement;
  eyebrowRabbit: EyebrowRabbit;
  rainRabbit: RainRabbitMode;
  fade: ScrollFadeConfig;
}
```

Append to `src/config/stackInvaders.config.ts`:

```ts
/** Scroll-out fade into the seam below, matching Bullet Time's. */
export const STACK_FADE = {
  start: 'top top',
  end: '80% top',
  scrub: true,
  maxBlurPx: 8,
} as const;
```

`src/config/sectionShell.config.ts`:

```ts
import type { SectionShellConfig } from '@/components/SectionShell/sectionShell.types';
import { BULLET_FADE } from '@/config/bulletTime.config';
import { STACK_FADE } from '@/config/stackInvaders.config';
import { EYEBROW_RABBIT, HEADING_PLACEMENT, RAIN_RABBIT } from '@/consts/rabbit.consts';
import { SECTION_HEADINGS, SECTION_IDS } from '@/consts/sections.consts';

/** One entry per content section; a new section adds one here. */
export const SECTION_SHELLS = {
  bulletTime: {
    sectionId: SECTION_IDS.bulletTime,
    heading: SECTION_HEADINGS.bulletTime,
    // Bullet Time fades its heading in with the bullets, so it places the heading itself.
    headingPlacement: HEADING_PLACEMENT.section,
    eyebrowRabbit: EYEBROW_RABBIT.peek,
    rainRabbit: RAIN_RABBIT.outline,
    fade: BULLET_FADE,
  },
  stackInvaders: {
    sectionId: SECTION_IDS.stackInvaders,
    heading: SECTION_HEADINGS.stackInvaders,
    headingPlacement: HEADING_PLACEMENT.shell,
    eyebrowRabbit: EYEBROW_RABBIT.hop,
    rainRabbit: RAIN_RABBIT.glyph,
    fade: STACK_FADE,
  },
} as const satisfies Record<string, SectionShellConfig>;
```

- [ ] **Step 2: Write the failing tests**

`src/components/SectionShell/SectionShell.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { describe, expect, it } from 'vitest';
import { SECTION_SHELLS } from '@/config/sectionShell.config';
import type { SectionShellConfig } from './sectionShell.types';
import { SectionShell } from './SectionShell';

const Harness = ({ config }: { config: SectionShellConfig }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <SectionShell config={config} sectionRef={sectionRef} fadeRefs={[contentRef]}>
      <div ref={contentRef}>content</div>
    </SectionShell>
  );
};

describe('SectionShell', () => {
  it('renders a labelled section tagged for the rain rabbit', () => {
    const { container } = render(<Harness config={SECTION_SHELLS.stackInvaders} />);
    const section = container.querySelector('section');
    expect(section).toHaveAttribute('id', 'stack-invaders');
    expect(section).toHaveAttribute('aria-labelledby', 'stack-invaders-title');
    expect(section).toHaveAttribute('data-rain-rabbit', 'glyph');
    expect(screen.getByRole('heading', { level: 2, name: 'EXTERMINATE THE STACK BUGS' })).toBeInTheDocument();
  });

  it('leaves the heading to the section when placement is "section"', () => {
    render(<Harness config={SECTION_SHELLS.bulletTime} />);
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
  });

  it('adds a hidden black veil for the scroll-out fade', () => {
    const { container } = render(<Harness config={SECTION_SHELLS.stackInvaders} />);
    expect(container.querySelector('section > [aria-hidden="true"].bg-black')).not.toBeNull();
  });
});
```

Append inside the `describe('with motion')` block of `src/features/stackInvaders/StackInvadersSection.test.tsx`:

```tsx
    it('is tagged for rain rabbits and has a hopping eyebrow rabbit', () => {
      const { container } = render(<StackInvadersSection />);
      expect(container.querySelector('section')).toHaveAttribute('data-rain-rabbit', 'glyph');
      expect(container.querySelector('.eyebrow-hop')).not.toBeNull();
    });
```

- [ ] **Step 3: Run to verify they fail**

Run: `pnpm vitest run src/components/SectionShell src/features/stackInvaders/StackInvadersSection.test.tsx`
Expected: FAIL, because `./SectionShell` can't be resolved and the new Stack test finds no `data-rain-rabbit`.

- [ ] **Step 4: Write `SectionShell`**

`src/components/SectionShell/SectionShell.tsx`:

```tsx
import { useRef, type ReactNode, type RefObject } from 'react';
import { HEADING_PLACEMENT } from '@/consts/rabbit.consts';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useScrollFade } from '@/hooks/useScrollFade';
import { cn } from '@/lib/utils';
import { SectionHeading } from './heading/SectionHeading';
import type { SectionShellConfig } from './sectionShell.types';

interface SectionShellProps {
  config: SectionShellConfig;
  sectionRef: RefObject<HTMLElement | null>;
  /** Layers that blur on scroll-out. Pass each one separately when a layer holds a -z-20 image. */
  fadeRefs: readonly RefObject<HTMLElement | null>[];
  className?: string;
  children: ReactNode;
}

/**
 * Shared frame of a content section: labelled `<section>`, heading with its eyebrow rabbit, scroll-out
 * fade to black, and the `data-rain-rabbit` tag the page rain reads. No `isolate`, no opaque background.
 */
export const SectionShell = ({ config, sectionRef, fadeRefs, className, children }: SectionShellProps) => {
  const veilRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const shellHeading = config.headingPlacement === HEADING_PLACEMENT.shell;

  useScrollFade({
    sectionRef,
    contentRefs: fadeRefs,
    veilRef,
    enabled: !reducedMotion,
    config: config.fade,
  });

  return (
    <section
      ref={sectionRef}
      id={config.sectionId}
      aria-labelledby={config.heading.id}
      data-rain-rabbit={config.rainRabbit}
      className={cn('relative overflow-hidden', className)}
    >
      {shellHeading && <SectionHeading {...config.heading} rabbit={config.eyebrowRabbit} />}
      {children}
      <div
        ref={veilRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-black opacity-0"
      />
    </section>
  );
};
```

`src/components/SectionShell/index.ts`:

```ts
export { SectionHeading } from './heading/SectionHeading';
export { SectionShell } from './SectionShell';
```

- [ ] **Step 5: Move Stack Invaders onto the shell**

In `src/features/stackInvaders/StackInvadersSection.tsx`:
- Replace the imports of `SectionHeading` and `SECTION_HEADINGS, SECTION_IDS` with `import { SectionShell } from '@/components/SectionShell';` and `import { SECTION_SHELLS } from '@/config/sectionShell.config';`.
- Add `const contentRef = useRef<HTMLDivElement>(null);`.
- Replace the returned JSX's outer `<section …>` and the `<SectionHeading … />` line. Everything inside the content `<div>` stays exactly as it is today:

```tsx
  return (
    <SectionShell
      config={SECTION_SHELLS.stackInvaders}
      sectionRef={sectionRef}
      fadeRefs={[contentRef]}
      className="flex h-svh min-h-[36rem] flex-col items-center px-4 pt-4 pb-3"
    >
      {!reducedMotion && <SideStreams side="left" />}
      {!reducedMotion && <SideStreams side="right" />}
      <div ref={contentRef} className="flex min-h-0 w-full flex-1 flex-col items-center">
        {reducedMotion ? (
          /* …unchanged reduced-motion block… */
        ) : (
          /* …unchanged game block… */
        )}
      </div>
    </SectionShell>
  );
```

The shell renders the heading first, before `SideStreams`. That's fine, because the streams are absolutely positioned.

- [ ] **Step 6: Run tests**

Run: `pnpm vitest run src/components/SectionShell src/features/stackInvaders`
Expected: PASS, both new and existing tests.

- [ ] **Step 7: Look at it**

Run `pnpm dev` and check that:
- Stack looks the same at rest;
- the hop plays once when the heading scrolls in;
- scrolling into the landing seam blurs Stack to black;
- the game still starts, fires and finishes.

Run `pnpm lint && pnpm typecheck`. Do not commit.

---

### Task 5: Bullet Time on the shell

**Files:**
- Modify: `src/features/bulletTime/BulletTimeSection.tsx`
- Modify: `src/features/bulletTime/BulletTimeSection.test.tsx` (append one test)

**Interfaces:**
- Consumes: `SectionShell`, `SectionHeading` (`@/components/SectionShell`), `SECTION_SHELLS.bulletTime` (Task 4)
- Produces: nothing new

- [ ] **Step 1: Write the failing test**

Append to `src/features/bulletTime/BulletTimeSection.test.tsx` inside `describe('BulletTimeSection')`:

```tsx
  it('is tagged for outline rain rabbits and shows a peeking eyebrow rabbit', () => {
    const { container } = render(<BulletTimeSection />);
    expect(container.querySelector('section')).toHaveAttribute('data-rain-rabbit', 'outline');
    expect(container.querySelector('.eyebrow-peek')).not.toBeNull();
  });
```

- [ ] **Step 2: Run to verify it fails**

Run: `pnpm vitest run src/features/bulletTime/BulletTimeSection.test.tsx`
Expected: FAIL on the new test.

- [ ] **Step 3: Move Bullet Time onto the shell**

In `src/features/bulletTime/BulletTimeSection.tsx`:
- Imports:
  - remove `SectionHeading` from `@/components/SectionHeading`, `BULLET_FADE` from the config import (keep `BULLET_GROUP, NEO_IMAGE`), `SECTION_HEADINGS, SECTION_IDS`, and `useScrollFade`;
  - add `import { SectionHeading, SectionShell } from '@/components/SectionShell';` and `import { SECTION_SHELLS } from '@/config/sectionShell.config';`.
- Remove `const veilRef = useRef<HTMLDivElement>(null);` and the whole `useScrollFade({...})` call.
- Add, after the hooks: `const shell = SECTION_SHELLS.bulletTime;`
- Replace the outer `<section …>` with:

```tsx
    <SectionShell
      config={shell}
      sectionRef={sectionRef}
      fadeRefs={[photoRef, contentRef]}
      className="h-svh min-h-[34rem]"
    >
```

  and its closing tag with `</SectionShell>`.
- Change the heading line to:

```tsx
          <SectionHeading {...shell.heading} rabbit={shell.eyebrowRabbit} />
```

- Delete the trailing veil `<div ref={veilRef} … />` (the shell renders it now).

Everything else (photo, decode, gradients, bullets, terminal) is unchanged. The photo and the content keep blurring separately, so the `-z-20` photo stays under the rain.

- [ ] **Step 4: Run tests**

Run: `pnpm vitest run src/features/bulletTime`
Expected: PASS, all old tests plus the new one.

- [ ] **Step 5: Look at it**

Run `pnpm dev` and check that:
- the Home → Neo transition is unchanged (black → rain → Neo);
- the heading still fades in with the bullets, and the peek plays once;
- scrolling down still blurs both Neo and the bullets to black, then the rabbit falls in the seam.

Run `pnpm lint && pnpm typecheck`. Do not commit.

---

### Task 6: Rain rabbit logic (pure)

**Files:**
- Create: `src/components/MatrixRain/rainRabbit.types.ts`
- Create: `src/components/MatrixRain/rainRabbit.utils.ts`
- Test: `src/components/MatrixRain/rainRabbit.utils.test.ts`
- Modify: `src/config/matrixRain.config.ts` (add `rabbitSelector` next to `homeSelector`)

**Interfaces:**
- Consumes: `RAIN_RABBIT`, `GUTTER_SIDE`, `RABBIT_ICON_PATHS`, `RABBIT_ICON_SIZE`, `RAIN_RABBIT_TUNING`, types (Task 1); `between`, `randomGlyphs` (`@/utils/random.utils`); `CanvasSize` (`@/types/canvas.types`); `Random` (`@/types/random.types`)
- Produces:
  - `rabbitMask(inStroke: (x: number, y: number) => boolean, grid: number): RabbitCell[]`
  - `shapeBoxWidth(shape: RainRabbitShape): number`
  - `gutterX(viewportWidth: number, boxWidth: number, side: GutterSide, random: Random): number | null`
  - `visibleTargets(sections: readonly TaggedSection[], scrollY: number, viewportHeight: number): TaggedSection[]`
  - `resolveShape(mode: RainRabbitMode, random: Random): RainRabbitShape`
  - `scheduleNext(now: number, random: Random): number`
  - `spawnEvent(options: SpawnOptions): RainRabbitEvent | null`
  - `glyphHeadY(event: RainRabbitEvent, now: number): number`
  - `outlineCellAlpha(cell: RabbitCell, index: number, elapsedMs: number): number`
  - `outlineDriftRows(elapsedMs: number): number`
  - `isEventDone(event: RainRabbitEvent, now: number, scrollY: number, viewportHeight: number): boolean`
  - `readTargets(): TaggedSection[]`, `isRainRabbitMode(value: string | undefined): value is RainRabbitMode`
  - `RABBIT_ICON_PATH: string`, `RAIN_RABBIT_GLYPHS: string[]`

- [ ] **Step 1: Types and config**

`src/components/MatrixRain/rainRabbit.types.ts`:

```ts
import type { CanvasSize } from '@/types/canvas.types';
import type { Random } from '@/types/random.types';
import type { RainRabbitMode, RainRabbitShape } from '@/types/rabbit.types';

/** A cell of the outline grid the rabbit's stroke passes through. */
export interface RabbitCell {
  col: number;
  row: number;
}

/** A section tagged `data-rain-rabbit`, in page px. */
export interface TaggedSection {
  mode: RainRabbitMode;
  top: number;
  bottom: number;
}

/** One rain rabbit. `x` is screen px; `top` is page px (glyph: where the head starts; outline: box top). */
export interface RainRabbitEvent {
  shape: RainRabbitShape;
  x: number;
  top: number;
  startedAt: number;
  /** Glyph: the trail above the head. Outline: one glyph per mask cell. Re-rolled while drawing. */
  glyphs: string[];
}

export interface SpawnOptions {
  targets: readonly TaggedSection[];
  now: number;
  scrollY: number;
  viewport: CanvasSize;
  cellCount: number;
  random: Random;
}

export interface RabbitArt {
  icon: Path2D;
  mask: RabbitCell[];
}

export interface RainRabbit {
  draw: (ctx: CanvasRenderingContext2D, now: number, viewport: CanvasSize, scrollY: number) => void;
}
```

In `src/config/matrixRain.config.ts`, below `homeSelector`:

```ts
  /** Sections whose rain may show a rabbit; the attribute value is a `RAIN_RABBIT` mode. */
  rabbitSelector: '[data-rain-rabbit]',
```

- [ ] **Step 2: Write the failing tests**

`src/components/MatrixRain/rainRabbit.utils.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { RAIN_RABBIT_TUNING } from '@/config/rabbit.config';
import { GUTTER_SIDE, RAIN_RABBIT } from '@/consts/rabbit.consts';
import { createSeededRandom } from '@/utils/random.utils';
import type { RainRabbitEvent, TaggedSection } from './rainRabbit.types';
import {
  gutterX,
  isEventDone,
  outlineCellAlpha,
  rabbitMask,
  resolveShape,
  scheduleNext,
  shapeBoxWidth,
  spawnEvent,
  visibleTargets,
} from './rainRabbit.utils';

const { gutterRatio, intervalMs, outline, glyph } = RAIN_RABBIT_TUNING;
const WIDTHS = [344, 390, 768, 1280, 1920, 3440];
const SHAPES = [RAIN_RABBIT.glyph, RAIN_RABBIT.outline] as const;
const SIDES = [GUTTER_SIDE.left, GUTTER_SIDE.right] as const;
const SEEDS = Array.from({ length: 40 }, (_, i) => i + 1);
const always = (value: number) => () => value;

function section(mode: TaggedSection['mode'], top: number, bottom: number): TaggedSection {
  return { mode, top, bottom };
}

describe('rabbitMask', () => {
  it('keeps the cells whose centre is on the stroke', () => {
    const cells = rabbitMask((x) => x < 12, 4);
    expect(cells).toHaveLength(8);
    expect(cells.every((cell) => cell.col < 2)).toBe(true);
  });
});

describe('gutterX', () => {
  it('never places a rabbit in the centre strip, on any screen', () => {
    for (const width of WIDTHS) {
      const gutter = width * gutterRatio;
      for (const shape of SHAPES) {
        const box = shapeBoxWidth(shape);
        for (const side of SIDES) {
          for (const seed of SEEDS) {
            const x = gutterX(width, box, side, createSeededRandom(seed));
            if (x === null) {
              continue;
            }
            const inLeft = x >= 0 && x + box <= gutter;
            const inRight = x >= width - gutter && x + box <= width;
            expect(inLeft || inRight).toBe(true);
          }
        }
      }
    }
  });

  it('gives up when the gutter is too narrow for the box', () => {
    expect(gutterX(344, shapeBoxWidth(RAIN_RABBIT.outline), GUTTER_SIDE.left, Math.random)).toBeNull();
  });
});

describe('visibleTargets', () => {
  it('keeps only sections showing enough of themselves', () => {
    const sections = [
      section(RAIN_RABBIT.glyph, 0, 500),
      section(RAIN_RABBIT.glyph, 900, 1100),
      section(RAIN_RABBIT.glyph, 1000, 3000),
    ];
    expect(visibleTargets(sections, 1000, 800)).toEqual([sections[2]]);
  });
});

describe('resolveShape', () => {
  it('passes single modes through and splits "both"', () => {
    expect(resolveShape(RAIN_RABBIT.glyph, always(0.9))).toBe(RAIN_RABBIT.glyph);
    expect(resolveShape(RAIN_RABBIT.both, always(0.1))).toBe(RAIN_RABBIT.outline);
    expect(resolveShape(RAIN_RABBIT.both, always(0.9))).toBe(RAIN_RABBIT.glyph);
  });
});

describe('scheduleNext', () => {
  it('waits within the configured interval', () => {
    expect(scheduleNext(1000, always(0))).toBe(1000 + intervalMs[0]);
    expect(scheduleNext(1000, always(1))).toBe(1000 + intervalMs[1]);
  });
});

describe('spawnEvent', () => {
  const viewport = { width: 1920, height: 900 };

  it('spawns nothing without a visible tagged section', () => {
    expect(
      spawnEvent({ targets: [], now: 0, scrollY: 0, viewport, cellCount: 10, random: Math.random }),
    ).toBeNull();
  });

  it('an outline that cannot fit a phone gutter falls back to a glyph stream', () => {
    const event = spawnEvent({
      targets: [section(RAIN_RABBIT.outline, 0, 2000)],
      now: 0,
      scrollY: 0,
      viewport: { width: 390, height: 844 },
      cellCount: 10,
      random: createSeededRandom(3),
    });
    expect(event?.shape).toBe(RAIN_RABBIT.glyph);
  });

  it('an outline gets one glyph per mask cell and fits inside the visible section', () => {
    const event = spawnEvent({
      targets: [section(RAIN_RABBIT.outline, 500, 2500)],
      now: 0,
      scrollY: 600,
      viewport,
      cellCount: 42,
      random: createSeededRandom(5),
    });
    expect(event?.shape).toBe(RAIN_RABBIT.outline);
    expect(event?.glyphs).toHaveLength(42);
    expect(event?.top).toBeGreaterThanOrEqual(600);
    expect((event?.top ?? 0) + outline.grid * outline.fontPx).toBeLessThanOrEqual(600 + viewport.height);
  });
});

describe('outlineCellAlpha', () => {
  const cell = { col: 0, row: 9 };

  it('appears top to bottom, holds, then fades out', () => {
    expect(outlineCellAlpha(cell, 0, 0)).toBe(0);
    expect(outlineCellAlpha(cell, 0, outline.inMs)).toBe(1);
    expect(outlineCellAlpha(cell, 0, outline.inMs + outline.holdMs + outline.outMs + 1)).toBe(0);
  });
});

describe('isEventDone', () => {
  const glyphEvent: RainRabbitEvent = {
    shape: RAIN_RABBIT.glyph,
    x: 10,
    top: 0,
    startedAt: 0,
    glyphs: [],
  };

  it('a glyph stream ends once its head leaves the bottom of the screen', () => {
    expect(isEventDone(glyphEvent, 100, 0, 800)).toBe(false);
    expect(isEventDone(glyphEvent, 1000 / glyph.speedPxPerMs, 0, 800)).toBe(true);
  });

  it('a glyph stream gives up after its max time', () => {
    expect(isEventDone(glyphEvent, glyph.maxMs + 1, 100_000, 800)).toBe(true);
  });

  it('an outline ends after its full in/hold/out time', () => {
    const event = { ...glyphEvent, shape: RAIN_RABBIT.outline };
    expect(isEventDone(event, outline.inMs, 0, 800)).toBe(false);
    expect(isEventDone(event, 60_000, 0, 800)).toBe(true);
  });
});
```

- [ ] **Step 3: Run to verify it fails**

Run: `pnpm vitest run src/components/MatrixRain/rainRabbit.utils.test.ts`
Expected: FAIL, because `./rainRabbit.utils` can't be resolved.

- [ ] **Step 4: Implement**

`src/components/MatrixRain/rainRabbit.utils.ts`:

```ts
import { MATRIX_RAIN } from '@/config/matrixRain.config';
import { RAIN_RABBIT_TUNING } from '@/config/rabbit.config';
import { GUTTER_SIDE, RABBIT_ICON_PATHS, RABBIT_ICON_SIZE, RAIN_RABBIT } from '@/consts/rabbit.consts';
import type { Random } from '@/types/random.types';
import type { GutterSide, RainRabbitMode, RainRabbitShape } from '@/types/rabbit.types';
import { between, randomGlyphs } from '@/utils/random.utils';
import type { RabbitCell, RainRabbitEvent, SpawnOptions, TaggedSection } from './rainRabbit.types';

const { gutterRatio, marginPx, minVisiblePx, intervalMs, outlineChance, leftChance, glyph, outline } =
  RAIN_RABBIT_TUNING;

export const RABBIT_ICON_PATH = RABBIT_ICON_PATHS.join(' ');
export const RAIN_RABBIT_GLYPHS = Array.from(MATRIX_RAIN.glyphs);
const RAIN_RABBIT_MODES: readonly string[] = Object.values(RAIN_RABBIT);

/** Cells of a grid laid over the 24px icon whose centre lies on the stroke. */
export function rabbitMask(inStroke: (x: number, y: number) => boolean, grid: number): RabbitCell[] {
  const cells: RabbitCell[] = [];
  const cellSize = RABBIT_ICON_SIZE / grid;
  for (let row = 0; row < grid; row++) {
    for (let col = 0; col < grid; col++) {
      if (inStroke((col + 0.5) * cellSize, (row + 0.5) * cellSize)) {
        cells.push({ col, row });
      }
    }
  }

  return cells;
}

export function shapeBoxWidth(shape: RainRabbitShape): number {
  if (shape === RAIN_RABBIT.outline) {
    return outline.grid * outline.fontPx;
  }

  return glyph.fontPx * glyph.iconScale;
}

/** Left edge (screen px) of a box inside one side gutter, or null when the gutter is too narrow. */
export function gutterX(
  viewportWidth: number,
  boxWidth: number,
  side: GutterSide,
  random: Random,
): number | null {
  const room = viewportWidth * gutterRatio - boxWidth - marginPx;
  if (room < 0) {
    return null;
  }
  const offset = marginPx + random() * room;
  const x = side === GUTTER_SIDE.left ? offset : viewportWidth - offset - boxWidth;

  return x;
}

export function visibleTargets(
  sections: readonly TaggedSection[],
  scrollY: number,
  viewportHeight: number,
): TaggedSection[] {
  const viewBottom = scrollY + viewportHeight;

  return sections.filter(
    (s) => Math.min(s.bottom, viewBottom) - Math.max(s.top, scrollY) >= minVisiblePx,
  );
}

export function resolveShape(mode: RainRabbitMode, random: Random): RainRabbitShape {
  if (mode !== RAIN_RABBIT.both) {
    return mode;
  }
  const shape = random() < outlineChance ? RAIN_RABBIT.outline : RAIN_RABBIT.glyph;

  return shape;
}

export function scheduleNext(now: number, random: Random): number {
  return now + between(intervalMs, random);
}

/** Page-px top of an outline box: inside the visible part of the section, fully on screen. */
function outlineTop(target: TaggedSection, scrollY: number, viewportHeight: number, random: Random): number {
  const boxHeight = outline.grid * outline.fontPx;
  const from = Math.max(target.top, scrollY);
  const to = Math.min(target.bottom, scrollY + viewportHeight) - boxHeight;
  const top = to <= from ? from : from + random() * (to - from);

  return top;
}

export function spawnEvent({ targets, now, scrollY, viewport, cellCount, random }: SpawnOptions): RainRabbitEvent | null {
  const target = targets[Math.floor(random() * targets.length)];
  if (!target) {
    return null;
  }
  const side = random() < leftChance ? GUTTER_SIDE.left : GUTTER_SIDE.right;
  const preferred = resolveShape(target.mode, random);
  const fits = gutterX(viewport.width, shapeBoxWidth(preferred), side, random) !== null;
  const shape = fits ? preferred : RAIN_RABBIT.glyph;
  const x = gutterX(viewport.width, shapeBoxWidth(shape), side, random);
  if (x === null) {
    return null;
  }
  const isGlyph = shape === RAIN_RABBIT.glyph;
  const top = isGlyph ? scrollY - shapeBoxWidth(shape) : outlineTop(target, scrollY, viewport.height, random);
  const glyphs = randomGlyphs(isGlyph ? glyph.trail : cellCount, RAIN_RABBIT_GLYPHS, random);

  return { shape, x, top, startedAt: now, glyphs };
}

/** Page-px y of a glyph stream's head. */
export function glyphHeadY(event: RainRabbitEvent, now: number): number {
  return event.top + (now - event.startedAt) * glyph.speedPxPerMs;
}

function outlineFadeFrom(index: number): number {
  return outline.inMs + outline.holdMs + (index % outline.staggerEvery) * outline.staggerMs;
}

/** Rows light up top to bottom during `inMs`, hold, then fade out slightly staggered. */
export function outlineCellAlpha(cell: RabbitCell, index: number, elapsedMs: number): number {
  const appearAt = (cell.row / outline.grid) * outline.inMs;
  if (elapsedMs < appearAt) {
    return 0;
  }
  const fadeFrom = outlineFadeFrom(index);
  if (elapsedMs < fadeFrom) {
    return 1;
  }

  return Math.max(0, 1 - (elapsedMs - fadeFrom) / outline.outMs);
}

export function outlineDriftRows(elapsedMs: number): number {
  return elapsedMs * outline.driftRowsPerMs;
}

export function isEventDone(event: RainRabbitEvent, now: number, scrollY: number, viewportHeight: number): boolean {
  const elapsed = now - event.startedAt;
  if (event.shape === RAIN_RABBIT.outline) {
    return elapsed > outlineFadeFrom(outline.staggerEvery - 1) + outline.outMs;
  }
  const belowScreen = glyphHeadY(event, now) - scrollY > viewportHeight + shapeBoxWidth(event.shape);

  return belowScreen || elapsed > glyph.maxMs;
}

export function isRainRabbitMode(value: string | undefined): value is RainRabbitMode {
  return value !== undefined && RAIN_RABBIT_MODES.includes(value);
}

function toTarget(element: HTMLElement): TaggedSection[] {
  const mode = element.dataset.rainRabbit;
  if (!isRainRabbitMode(mode)) {
    return [];
  }
  const { top, bottom } = element.getBoundingClientRect();

  return [{ mode, top: top + window.scrollY, bottom: bottom + window.scrollY }];
}

/** Every tagged section on the page, in page px. Read only when an event is about to spawn. */
export function readTargets(): TaggedSection[] {
  const elements = document.querySelectorAll<HTMLElement>(MATRIX_RAIN.rabbitSelector);

  return Array.from(elements).flatMap(toTarget);
}
```

Check: Prettier will reflow the long lines, and the file has to stay ≤ 200 lines. If it's over, move `readTargets`, `toTarget` and `isRainRabbitMode` into `rainRabbit.dom.utils.ts`.

- [ ] **Step 5: Run tests**

Run: `pnpm vitest run src/components/MatrixRain/rainRabbit.utils.test.ts`
Expected: PASS.

- [ ] **Step 6: Checkpoint**

Run: `pnpm lint && pnpm typecheck`
Expected: clean. Do not commit.

---

### Task 7: Draw rain rabbits in the page rain

**Files:**
- Create: `src/components/MatrixRain/drawRainRabbit.ts`
- Create: `src/components/MatrixRain/rainRabbit.ts`
- Test: `src/components/MatrixRain/rainRabbit.test.ts`
- Modify: `src/components/MatrixRain/startRain.ts`
- Modify: `src/components/MatrixRain/MatrixRain.tsx` (doc comment only)

**Interfaces:**
- Consumes: everything from Task 6, `RABBIT_COLORS` + `RAIN_RABBIT_TUNING` (Task 1), `MATRIX_RAIN`
- Produces: `createRainRabbit(random?: Random): RainRabbit` and `drawRainRabbit(ctx, event, now, scrollY, art, random): void`

- [ ] **Step 1: Write the failing test**

`src/components/MatrixRain/rainRabbit.test.ts`:

```ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RAIN_RABBIT_TUNING } from '@/config/rabbit.config';
import { createSeededRandom } from '@/utils/random.utils';
import { createRainRabbit } from './rainRabbit';

const VIEWPORT = { width: 1920, height: 900 };
const LATER = RAIN_RABBIT_TUNING.intervalMs[1] + 1;

function fakeCtx() {
  return {
    save: vi.fn(),
    restore: vi.fn(),
    fillText: vi.fn(),
    stroke: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    font: '',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    globalAlpha: 1,
  };
}

function tagSection(mode: string): HTMLElement {
  const section = document.createElement('section');
  section.dataset.rainRabbit = mode;
  vi.spyOn(section, 'getBoundingClientRect').mockReturnValue({ top: 0, bottom: 2000 } as DOMRect);
  document.body.append(section);

  return section;
}

describe('createRainRabbit', () => {
  beforeEach(() => {
    vi.stubGlobal('Path2D', class {});
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('waits a full interval before the first rabbit', () => {
    tagSection('glyph');
    const ctx = fakeCtx();
    const rabbit = createRainRabbit(createSeededRandom(1));
    rabbit.draw(ctx as unknown as CanvasRenderingContext2D, 0, VIEWPORT, 0);
    rabbit.draw(ctx as unknown as CanvasRenderingContext2D, 1000, VIEWPORT, 0);
    expect(ctx.stroke).not.toHaveBeenCalled();
  });

  it('draws a glyph rabbit in a tagged section once the interval passes', () => {
    tagSection('glyph');
    const ctx = fakeCtx();
    const rabbit = createRainRabbit(createSeededRandom(1));
    rabbit.draw(ctx as unknown as CanvasRenderingContext2D, 0, VIEWPORT, 0);
    rabbit.draw(ctx as unknown as CanvasRenderingContext2D, LATER, VIEWPORT, 0);
    expect(ctx.stroke).toHaveBeenCalledTimes(1);
  });

  it('draws nothing when no section is tagged (Home)', () => {
    const ctx = fakeCtx();
    const rabbit = createRainRabbit(createSeededRandom(1));
    rabbit.draw(ctx as unknown as CanvasRenderingContext2D, 0, VIEWPORT, 0);
    rabbit.draw(ctx as unknown as CanvasRenderingContext2D, LATER, VIEWPORT, 0);
    expect(ctx.stroke).not.toHaveBeenCalled();
    expect(ctx.fillText).not.toHaveBeenCalled();
  });
});
```

`src/test/setup.ts` makes `getContext` return `null`, so the outline mask is empty here. That's fine, because these tests only use glyph sections.

- [ ] **Step 2: Run to verify it fails**

Run: `pnpm vitest run src/components/MatrixRain/rainRabbit.test.ts`
Expected: FAIL, because `./rainRabbit` can't be resolved.

- [ ] **Step 3: Implement drawing**

`src/components/MatrixRain/drawRainRabbit.ts`:

```ts
import { MATRIX_RAIN } from '@/config/matrixRain.config';
import { RABBIT_COLORS, RAIN_RABBIT_TUNING } from '@/config/rabbit.config';
import { RABBIT_ICON_SIZE, RAIN_RABBIT } from '@/consts/rabbit.consts';
import type { Random } from '@/types/random.types';
import { randomGlyph } from '@/utils/random.utils';
import type { RabbitArt, RabbitCell, RainRabbitEvent } from './rainRabbit.types';
import {
  glyphHeadY,
  outlineCellAlpha,
  outlineDriftRows,
  RAIN_RABBIT_GLYPHS,
  shapeBoxWidth,
} from './rainRabbit.utils';

const { alpha, glyph, outline } = RAIN_RABBIT_TUNING;

/** A rain stream whose head is the rabbit icon: fading green trail above a dark gray rabbit. */
function drawGlyphStream(ctx: CanvasRenderingContext2D, event: RainRabbitEvent, now: number, scrollY: number, icon: Path2D): void {
  const box = shapeBoxWidth(event.shape);
  const headY = glyphHeadY(event, now) - scrollY;
  const trailX = event.x + (box - glyph.fontPx) / 2;
  ctx.font = `${glyph.fontPx}px ${MATRIX_RAIN.fontFamily}`;
  ctx.fillStyle = MATRIX_RAIN.trailColor;
  event.glyphs.forEach((char, index) => {
    ctx.globalAlpha = glyph.trailAlpha * (1 - index / event.glyphs.length);
    ctx.fillText(char, trailX, headY - index * glyph.fontPx);
  });
  const scale = box / RABBIT_ICON_SIZE;
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = RABBIT_COLORS.gray;
  ctx.lineWidth = glyph.strokeWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.translate(event.x, headY);
  ctx.scale(scale, scale);
  ctx.stroke(icon);
}

/** Glyphs light up in the rabbit's shape, drift down a little, then dissolve. */
function drawOutline(ctx: CanvasRenderingContext2D, event: RainRabbitEvent, now: number, scrollY: number, mask: readonly RabbitCell[], random: Random): void {
  const elapsed = now - event.startedAt;
  const drift = outlineDriftRows(elapsed);
  ctx.font = `${outline.fontPx}px ${MATRIX_RAIN.fontFamily}`;
  ctx.fillStyle = RABBIT_COLORS.gray;
  mask.forEach((cell, index) => {
    const cellAlpha = outlineCellAlpha(cell, index, elapsed);
    if (cellAlpha <= 0) {
      return;
    }
    if (random() < outline.rerollChance) {
      event.glyphs[index] = randomGlyph(RAIN_RABBIT_GLYPHS, random);
    }
    ctx.globalAlpha = alpha * cellAlpha;
    ctx.fillText(
      event.glyphs[index] ?? '',
      event.x + cell.col * outline.fontPx,
      event.top + (cell.row + drift) * outline.fontPx - scrollY,
    );
  });
}

export function drawRainRabbit(ctx: CanvasRenderingContext2D, event: RainRabbitEvent, now: number, scrollY: number, art: RabbitArt, random: Random): void {
  ctx.save();
  if (event.shape === RAIN_RABBIT.glyph) {
    drawGlyphStream(ctx, event, now, scrollY, art.icon);
  } else {
    drawOutline(ctx, event, now, scrollY, art.mask, random);
  }
  ctx.restore();
}
```

`src/components/MatrixRain/rainRabbit.ts`:

```ts
import { RAIN_RABBIT_TUNING } from '@/config/rabbit.config';
import type { Random } from '@/types/random.types';
import { drawRainRabbit } from './drawRainRabbit';
import type { RabbitArt, RainRabbit, RainRabbitEvent } from './rainRabbit.types';
import {
  isEventDone,
  RABBIT_ICON_PATH,
  rabbitMask,
  readTargets,
  scheduleNext,
  spawnEvent,
  visibleTargets,
} from './rainRabbit.utils';

/** Icon path plus the outline grid cells, built once. Without a 2D context the outline is empty. */
function createRabbitArt(): RabbitArt {
  const icon = new Path2D(RABBIT_ICON_PATH);
  const probe = document.createElement('canvas').getContext('2d');
  if (!probe) {
    return { icon, mask: [] };
  }
  probe.lineWidth = RAIN_RABBIT_TUNING.outline.strokeWidth;
  const mask = rabbitMask((x, y) => probe.isPointInStroke(icon, x, y), RAIN_RABBIT_TUNING.outline.grid);

  return { icon, mask };
}

/**
 * Rare rabbits in the section rain: waits a random interval, then shows one rabbit in a visible
 * `data-rain-rabbit` section's side gutter. One at a time; Home is never tagged, so it never gets one.
 */
export function createRainRabbit(random: Random = Math.random): RainRabbit {
  const art = createRabbitArt();
  let nextAt: number | null = null;
  let event: RainRabbitEvent | null = null;

  return {
    draw(ctx, now, viewport, scrollY) {
      nextAt ??= scheduleNext(now, random);
      if (!event && now >= nextAt) {
        const targets = visibleTargets(readTargets(), scrollY, viewport.height);
        event = spawnEvent({ targets, now, scrollY, viewport, cellCount: art.mask.length, random });
        nextAt = event ? nextAt : scheduleNext(now, random);
      }
      if (!event) {
        return;
      }
      drawRainRabbit(ctx, event, now, scrollY, art, random);
      if (isEventDone(event, now, scrollY, viewport.height)) {
        event = null;
        nextAt = scheduleNext(now, random);
      }
    },
  };
}
```

- [ ] **Step 4: Wire it into the rain**

In `src/components/MatrixRain/startRain.ts`:
- Add `import { createRainRabbit } from './rainRabbit';`.
- Below `let scrollFrameId = 0;` add:

```ts
  // Reduced motion paints still frames only, so it never gets rain rabbits.
  const rabbit = reducedMotion ? null : createRainRabbit();
```

- In `tick`, after `draw();`, add:

```ts
    rabbit?.draw(ctx, time, size, window.scrollY);
```

In `MatrixRain.tsx`, add one line to the doc comment: `Sections tagged data-rain-rabbit get a rare dark-gray rabbit in their side gutters (see rainRabbit.ts).`

- [ ] **Step 5: Run tests**

Run: `pnpm vitest run src/components/MatrixRain`
Expected: PASS, the new tests plus all existing rain tests.

- [ ] **Step 6: Look at it**

To see it fast while checking, temporarily set `RAIN_RABBIT_TUNING.intervalMs` to `[3000, 5000]`, then run `pnpm dev`. Check that:
- Neo shows outline rabbits only in the side margins on a wide screen;
- Stack shows glyph-headed streams;
- Home shows none;
- on a phone width, only glyph streams appear.

**Put `intervalMs` back to `[25_000, 45_000]`.** Run `pnpm lint && pnpm typecheck`. Do not commit.

---

### Task 8: Full verification, phones, tuning with Michael

**Files:**
- Modify (only if tuning needs it): `src/config/rabbit.config.ts`
- Modify: `.claude/rules/react-ui.md`

- [ ] **Step 1: Full suite**

Run: `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e`
Expected: all green, including axe and `rabbitHole.spec.ts`.

- [ ] **Step 2: Five phones**

Use the `mobile-check` skill (`pnpm test:mobile`) and open every screenshot in `test-results/mobile/`. On each phone, check that:
- Neo and Stack headings fit and their eyebrow rabbits don't push the line out of the screen;
- the seams are black gaps with nothing clipped;
- the Fold (344px) fall sway stays on screen.

- [ ] **Step 3: Rules update**

Add to `.claude/rules/react-ui.md` under **Motion**:

```md
- Content sections after Home render through `SectionShell` with an entry in `SECTION_SHELLS`
  (heading, eyebrow rabbit, rain rabbit, fade). Put a `RabbitSeam` between sections, never on Home's
  bottom edge (Home has the rabbit button). Blur layers holding a -z-20 image separately via `fadeRefs`.
```

- [ ] **Step 4: Show Michael**

Run `pnpm dev`, share the URL, and walk through Home → Neo (no rabbit) → seam fall → Stack (hop) → landing seam. Tune `rabbit.config.ts` values with him in the browser until he approves. Re-run Step 1 after any change.

---

### Task 9: Commit and PR (after Michael approves)

- [ ] **Step 1: Check the diff against the rules**

Run: `git status && git diff --stat`. Read the diff against `CLAUDE.md` and `.claude/rules/`, and fix anything off.

- [ ] **Step 2: Commit in logical pieces, explicit paths only**

```bash
git add src/consts/rabbit.consts.ts src/types/rabbit.types.ts src/config/rabbit.config.ts \
  src/utils/math.utils.ts src/utils/math.utils.test.ts src/components/RabbitSeam src/pages/HomePage.tsx \
  e2e/rabbitHole.spec.ts
git commit -m "feat: rabbit falls through the seams between sections

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"

git add src/components/SectionShell src/components/SectionHeading.tsx src/config/sectionShell.config.ts \
  src/config/stackInvaders.config.ts src/features/stackInvaders/StackInvadersSection.tsx \
  src/features/stackInvaders/StackInvadersSection.test.tsx src/features/bulletTime/BulletTimeSection.tsx \
  src/features/bulletTime/BulletTimeSection.test.tsx
git commit -m "feat: shared SectionShell with eyebrow rabbits

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"

git add src/components/MatrixRain src/config/matrixRain.config.ts .claude/rules/react-ui.md \
  docs/superpowers/plans/2026-12-03-rabbit-hole.md
git commit -m "feat: rare rabbits in the section rain

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

(`src/components/SectionHeading.tsx` is staged as a deletion.) Before each commit, check `git status` for anything left unstaged that belongs to it. Michael may have other files modified in parallel, so leave those alone.

- [ ] **Step 3: Push and open the PR**

```bash
git push -u origin feat/rabbit-hole
gh pr create --base main --title "feat: follow the rabbit down the page" --body "$(cat <<'EOF'
- Rabbit falls through black seams between sections (Neo → Stack) and lands in the last one, ready for Journey
- Shared config-driven `SectionShell` (heading, eyebrow rabbit peek/hop, scroll-out fade, rain tag); Bullet Time and Stack moved onto it
- Rare dark-gray rabbits in the section rain (glyph stream / glyph outline), never on Home
- .claude: react-ui.md notes SectionShell + RabbitSeam usage

Verified: lint, typecheck, unit, e2e (axe + rabbitHole), mobile-check on 5 phones

🤖 Generated with [Claude Code](https://claude.com/claude-code)
EOF
)"
```

Never merge. Michael merges after CI is green.
