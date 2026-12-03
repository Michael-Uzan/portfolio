# Rabbit hole: following the rabbit down the page

The Home rabbit button says "follow the white rabbit". After that, the rabbit disappears. This feature keeps it
around as you scroll, so the page feels like one fall down the hole that ends on the Journey trail.

The look was picked by playing throwaway prototypes in `.superpowers/brainstorm/` (not shipped).

## What the visitor sees

1. **Fall in the seams (A).** Between sections there's an empty black gap with only rain in it. The rabbit falls
   through it as you scroll: small, swaying side to side like Alice falling, tumbling 1.5 turns, with a trail
   of katakana glyphs following its curve.
   - Neo → Stack: the rabbit falls in and out of the gap.
   - Stack → (Journey): the rabbit lands. The sway and spin settle and it sits upright at the bottom of the gap.
     Journey's rewrite starts its trail at that spot.
   - Home → Neo: **no rabbit.** Home already has the rabbit button and the dense rain.
2. **Rabbit in the rain (D).** Every now and then (rarely) the section rain shows a dark gray rabbit in the
   side margins, either:
   - **glyph**: one stream falls with the rabbit icon as its head, or
   - **outline**: glyphs light up in the rabbit's shape, hold for a second while drifting down, then dissolve.

   Never on Home. Never over content.
3. **Eyebrow rabbits (E).** A tiny dark gray rabbit in the `// eyebrow` line plays once, the first time the
   heading comes into view:
   - Bullet Time: **peek**. It pops up at the end of the eyebrow, ducks, and leaves its ears showing.
   - Stack Invaders: **hop**. It hops along the eyebrow text and sits at the end.

The rabbit is the lucide `Rabbit` icon everywhere, the same one as the Home button. Custom drawings and a
head-only crop were tried and rejected.

## Locked look values

These are the starting values in config, tuned in the browser during the build.

| What                  | Value                                                                  |
| --------------------- | ---------------------------------------------------------------------- |
| Seam height           | `60svh`                                                                |
| Fall rabbit size      | 48px, white, soft white glow                                           |
| Sway                  | 1.5 side-to-side swings per seam, width `min(120px, 20vw)`             |
| Tumble                | 540° over the seam, eased in-out                                       |
| Glyph trail           | 7 glyphs, step 0.035 of seam progress, glyphs re-roll as it falls      |
| Rain rabbit color     | dark gray (`~#8a8a8a` at ~0.55 alpha), no glow                         |
| Rain rabbit rate      | one event every 25–45s, random; one at a time                          |
| Rain rabbit placement | outer ~22% of the width on either side                                 |
| Outline rabbit        | 18×18 glyph cells, 14px font                                           |
| Eyebrow rabbit        | 16px, same dark gray                                                   |

## Structure

### `SectionShell` (new, shared)

Every content section after Home uses it. Bullet Time and Stack Invaders move onto it now; the next sections
will too. A new section is one config entry plus its content.

```tsx
// HomePage
<HomeSection />
<BulletTimeSection />            {/* renders <SectionShell config={SECTION_SHELLS.bulletTime}> */}
<RabbitSeam kind={SEAM_KIND.fall} />
<StackInvadersSection />         {/* renders <SectionShell config={SECTION_SHELLS.stackInvaders}> */}
<RabbitSeam kind={SEAM_KIND.land} />
```

```ts
// src/config/sectionShell.config.ts
export const SECTION_SHELLS = {
  bulletTime: {
    sectionId: SECTION_IDS.bulletTime,
    heading: SECTION_HEADINGS.bulletTime,
    eyebrowRabbit: EYEBROW_RABBIT.peek,
    rainRabbit: RAIN_RABBIT.outline,
    fade: BULLET_FADE,
  },
  stackInvaders: {
    sectionId: SECTION_IDS.stackInvaders,
    heading: SECTION_HEADINGS.stackInvaders,
    eyebrowRabbit: EYEBROW_RABBIT.hop,
    rainRabbit: RAIN_RABBIT.glyph,
    fade: STACK_FADE,
  },
} as const;
```

`RAIN_RABBIT` is `glyph | outline | both`. `EYEBROW_RABBIT` is `peek | hop`. Both are `as const` sets.

The shell owns:

- the `<section>` element (`id`, `aria-labelledby`, `relative overflow-hidden`, no opaque background, no
  `isolate`, so the page rain still shows),
- the `SectionHeading` with its eyebrow rabbit,
- the black veil plus `useScrollFade`,
- the `data-rain-rabbit` tag that the global rain reads.

The section keeps its own layout and passes extra pieces in:

- `fadeTargets`: which elements blur on scroll-out. It defaults to the shell's content wrapper. Bullet Time
  passes its photo and content refs, because a `filter` on one shared wrapper would put the `-z-20` Neo photo
  above the rain.
- `headingSlot` / `headingRef`: Bullet Time positions its heading absolutely and fades it in with the bullets
  (`useBulletReveal`). The shell renders the heading where the section asks and hands the ref back. Stack keeps
  its heading in normal flow.

The exact prop shape (render prop vs. slot props) is settled in the plan, with whatever keeps both sections
simplest.

Stack Invaders gets a scroll-out fade (`STACK_FADE`), so both sections slide into black before their seam.

### `RabbitSeam` (new, shared)

- An empty block, `SEAM.heightSvh` tall, `aria-hidden`.
- Inside it: one `position: fixed` rabbit (hidden until the seam is on screen) and 7 trail spans.
- `useRabbitFall` creates one ScrollTrigger on the seam (`start: 'top bottom'`, `end: 'bottom top'` region,
  scrubbed) and sets transforms from pure functions:
  - `fallPose(progress, kind, viewport)` → `{ x, y, rotation, opacity }`
    - `fall`: enters above the viewport, exits below, sways and tumbles the whole way.
    - `land`: the same path, but sway and spin ease to 0 and `y` ends at the seam's bottom centre, where it stays.
  - `trailPoses(progress, kind, viewport)` → one pose per glyph at `progress - i * step`, hidden when `< 0`;
    for `land` the trail fades out just before touching down.
- Glyph re-rolling runs on a small interval only while the seam is on screen.

### Rain rabbit (`MatrixRain/rainRabbit.ts`, new)

- Runs inside `startRain`'s existing loop and draws after `drawFrame`, on the same canvas. No second canvas, no
  second rAF.
- The scheduler (pure, testable) holds `nextAt` and the current event. When it's time, it reads the visible
  `[data-rain-rabbit]` sections' rects. If none is visible it waits for the next window. Otherwise it picks one
  and spawns that section's mode (`both` picks at random).
- Placement: a random column or cell box inside the left or right gutter (outer ~22%), never the centre strip.
- Outline mask: lucide's rabbit path → `Path2D` → `isPointInStroke` on an 18×18 grid, computed once and cached.
  If lucide exports the icon's node data, the path comes from there. If not, it's copied once into
  `rabbit.consts.ts`, with the lucide version noted.
- It pauses with the rain (hidden tab), and there are no events under reduced motion.

### Eyebrow rabbits (`SectionShell/eyebrow/`)

- `EyebrowPeek` and `EyebrowHop`: lucide `Rabbit` at 16px, `aria-hidden`, CSS keyframes.
- They play once when `useInView` first reports the heading as visible.
- Hop's end position comes from the eyebrow text width, measured once and set as a CSS variable.

## Reduced motion

- Seams shrink to a short gap (`SEAM.reducedHeightSvh`). No fall, no trail. On the `land` seam the rabbit sits
  still at the landing spot.
- No rain rabbits.
- Eyebrows show their end state, no animation: ears showing for peek, sitting at the end for hop.

## Files

```
src/components/SectionShell/
  SectionShell.tsx  sectionShell.types.ts  index.ts
  eyebrow/EyebrowPeek.tsx  eyebrow/EyebrowHop.tsx
src/components/RabbitSeam/
  RabbitSeam.tsx  useRabbitFall.ts  rabbitFall.utils.ts  rabbitFall.utils.test.ts
  rabbitFall.types.ts  index.ts
src/components/MatrixRain/
  rainRabbit.ts  rainRabbit.utils.ts  rainRabbit.test.ts
src/config/rabbit.config.ts          SEAM, FALL, TRAIL, RAIN_RABBIT_TUNING, EYEBROW tuning
src/config/sectionShell.config.ts    SECTION_SHELLS
src/consts/rabbit.consts.ts          SEAM_KIND, RAIN_RABBIT, EYEBROW_RABBIT (+ path data if needed)
```

Changed: `BulletTimeSection`, `StackInvadersSection`, `SectionHeading` (eyebrow slot), `HomePage`, `startRain`,
`bulletTime.config.ts` (fade moves into the shell config), plus a new `STACK_FADE`.

Each file stays at 200 lines or fewer, per the repo rules.

## Testing

- **Unit:** `fallPose` (entry, exit, landing at rest with 0 sway and 0 rotation, sway bound at 344px wide),
  `trailPoses` (follows the path, hidden before start), the rain scheduler (respects the interval, one event at
  a time, skips when no tagged section is visible), gutter placement (never touches the centre strip at phone,
  tablet, desktop and ultrawide).
- **Component:** the shell renders `section` + `h2` + `aria-labelledby` + `data-rain-rabbit`; both sections
  still pass their existing tests; the eyebrow end states under reduced motion; the seam is `aria-hidden`.
- **E2E:** the axe scan stays clean.
- **Mobile:** the `mobile-check` skill on all 5 phones; look at both seams and both headings.

## Out of scope

- The Journey side of the handoff. Journey's rewrite owns picking the rabbit up from the landing spot.
- Rain rabbits on Home.
- Custom rabbit art.
