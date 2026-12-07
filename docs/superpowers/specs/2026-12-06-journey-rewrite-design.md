# Journey rewrite

The rabbit falls through the seams and lands at the bottom of the last gap. Right now nothing picks it up, and
Journey is hidden. This rewrite brings Journey back as a straight-line route that runs down the page on every
screen. The landed rabbit keeps walking it, and the route turns to binary behind it.

Sketch: a zigzag of nodes joined by straight lines, each with its own length and angle.

## What the visitor sees

1. **Hand-off.** The rabbit lands at the bottom-centre of the land seam. That spot is the top of the route, so
   when you keep scrolling the same rabbit (same 48px lucide `Rabbit`, same pixel) walks on. One rabbit, no jump.
2. **Heading.** Same `SectionShell` heading, fade and rain rabbits as the other sections:
   `// my journey` + **DECODE MY CAREER PATH**. Eyebrow rabbit: `trail`
   (see `2026-12-07-journey-eyebrow-trail-design.md`).
3. **Title tunnel.** The first segment runs from the landing spot straight down behind the title. The title has a
   soft black radial backing, so the rabbit goes under it (hidden while its feet are inside the title box) and comes out below. Letters it passes under flick to
   katakana and settle back.
4. **Route.** Goes down on desktop and phones. No pin. Stations zigzag left/right, joined by straight segments of
   different lengths and angles.
   - **Not visited:** `matrix` green, 25% opacity, dot-dash (`2 6 8 6`).
   - **Visited:** a `1010101010…` line of VT323 digits in `matrix-bright` with a soft glow. The digits type in one
     by one behind the rabbit. The dashed line under them fades out where the binary covers it.
5. **Rabbit.** Stays at mid-screen while the page scrolls under it (its feet sit on the line). Faces the way it's
   walking: flipped when the segment heads left, no tilt.
6. **Stations.** Round node with the station icon and a `matrix` border. Reached ones glow, the active one scales
   up a bit. Until the rabbit reaches a station it shows only its year and a dim frozen katakana line; when the
   rabbit gets there, the line decodes into the real title and org (it re-encrypts if you scroll back above it).
   Labels: under the node on desktop, beside it toward the centre on phones (no room under a 344px zigzag).
7. **Terminal card.** The active station's card is a small terminal: `$ cat intel.log`, then the summary types out
   in VT323. Desktop: next to the active node, on its outer side (away from the centre lines), when the screen has room
   for it there (~1280px+). Otherwise, and on phones, it docks sticky at the bottom.
8. **Ending.** After the last station the line runs down to the bottom-centre of the section, where a dashed
   lock circle ("What's next") is the last stop. Its label works like a station's: the current year plus a
   katakana line that decodes into `What's next?` when the rabbit arrives. The card switches to
   `$ ./whats-next --decrypt` / `ACCESS PENDING…`, and the rabbit fades out walking off the bottom (a `fall` seam
   after Journey will pick it up once a next section exists).

Click a station → smooth scroll to where the rabbit sits on it.

No `lime-*` anywhere. Only theme greens: `matrix` (#1fa84f) for lines/borders/glow, `matrix-bright` (#4ade80)
for the binary. No neon.

## Geometry

`src/config/journey.config.ts` (rewritten):

- `STATION_LAYOUT`: one `{ xRatio, gapY }` per station, hand-tuned (layout "A", picked from screenshots): long
  near-vertical drops, wide shallow crossings and short steps, so no two segments share an angle.
- `MIN_SEGMENT_DROP`: a segment never gets flatter than ~25°, so phones don't get near-flat lines.
- `ROUTE_MAX_WIDTH = 720`. Route width = `min(viewport − gutters, ROUTE_MAX_WIDTH)`, centred. Same ratios on every
  screen, phones just squeeze them.
- Dash pattern, glow, digit size, decode and typing timings live here too.

`route/buildRoute.ts` (pure, replaces `buildPath`) returns:

- `start`: top-centre, the landing spot
- `points[]`: one per station
- `segments[]`: `{ from, to, length, angleDeg, digits }`. Segment 0 goes from `start` (behind the title) to
  station 1. The last one goes from the last station to the ending.
- `width`, `height`

Straight lines only.

## Binary line

One rotated SVG `<text>` per segment, filled with `1010…` sized to the segment's length (`segmentDigits`). Typing is
`digits.slice(0, n)`. The DOM only changes when `n` changes. Monospace keeps the spacing exact.

## Scroll and hand-off

- `src/config/handoff.config.ts`: `HANDOFF_LINE = '50%'`, shared by the seam and Journey.
- Land seam: end goes from `bottom bottom` to `bottom ${HANDOFF_LINE}` (it's not the last block anymore), so the
  rabbit touches down right when the Journey top hits mid-screen.
- Journey: one ScrollTrigger, scrub, `top ${HANDOFF_LINE}` → `bottom ${HANDOFF_LINE}`, mapped to distance along
  the route.
- On the frame it starts, the seam rabbit goes to opacity 0 and the route rabbit to 1, same pixel. Scrolling back
  up reverses it.
- Per frame (straight to the DOM, no React render): rabbit `x, y, rotation`, `revealedDigits` per segment.
- React state only on active-index change (8 times a pass): card, station decode, glow.
- Title scramble runs while the rabbit's y overlaps the title box.

## Folders

Subject subfolders, like `stackInvaders/`. No barrels inside the feature.

```text
features/journey/
  JourneySection.tsx  JourneySection.test.tsx
  route/    buildRoute.ts  route.types.ts  route.utils.ts (segmentDigits, angle, pointAtDistance)  + tests
  scroll/   useJourneyScroll.ts  journeyScroll.types.ts  journeyScroll.utils.ts (distance, activeIndex, revealedDigits)  + tests
  path/     JourneyRoute.tsx  RouteSegment.tsx  RouteRabbit.tsx
  station/  Station.tsx  StationCard.tsx  stationIcons.ts  formatPeriod.ts  + tests
  decode/   DecodeText.tsx  useDecodeText.ts  decode.utils.ts  + tests
  ending/   EndingNode.tsx  EndingCard.tsx  ending.utils.ts
src/config/journey.config.ts
src/config/handoff.config.ts
src/config/sectionShell.config.ts      (+ journey entry)
src/consts/sections.consts.ts          (+ journey heading)
src/components/TerminalCursor.tsx      (blinking block cursor, shared with Bullet Time's TerminalLine)
```

Rules to keep:

- Section has no `isolate` or opaque background (old Journey had `isolate`, which hides the rain). Route rabbit uses
  `z-30` like the seam rabbit, card and overlays stay below it.
- `.claude/rules/react-ui.md` says the land seam stays last on the page. Update it: the land seam sits right before
  Journey, which picks the rabbit up; later sections go after Journey with `fall` seams.

Deleted: `buildPath*`, `activeStationIndex*`, `useJourneyTimeline*`, `journeyLayout.types.ts`, `JourneyPath.tsx`.

## Reduced motion

- No scrub. The whole route is binary, every station shows its real text, title doesn't scramble.
- Rabbit sits still at the end by the lock stop; clicking "What's next" shows the ending card (no typing).
- The card docks at the bottom (no typing). Station 1 is shown first, clicking a station selects it.
- The seam already shows a still landed rabbit.

## A11y

- Route SVG, binary, rabbit and decode glyphs are `aria-hidden`.
- Station text is real DOM text. The decode is an `aria-hidden` overlay, so screen readers never hear katakana.
- `<ol role="list">` stays. Station buttons keep `aria-current="step"`.
- Card is `aria-live="polite"` and has the full summary for assistive tech right away. Typing is visual only.

## Performance

- One ScrollTrigger. Rabbit and digits are written straight to the DOM.
- Decode intervals only run while something is scrambling.
- Route geometry memoized on width.

## Testing

- **Unit:** `buildRoute` (start at top-centre, lengths/angles, min drop at 344px, width cap), `segmentDigits`,
  `pointAtDistance`, `activeIndex` and `revealedDigits` at the edges, decode ends on the real text, card side from
  `xRatio`.
- **Component:** shell heading `DECODE MY CAREER PATH`, 8 stations, docked card under reduced motion, live-region
  card.
- **E2E:** un-skip `e2e/journey.spec.ts` and rewrite it: scroll to station 4 → binary on segments 0–3, dashed after,
  card shows station 4, only one rabbit visible at the hand-off. Axe clean.
- **Mobile:** `mobile-check` on all 5 phones (incl. Fold 5 344px): route fits, title readable, sticky card never
  covers the active node.

## Out of scope

- New Journey content.
- Sections after Journey.
- Rabbit glyph trail on the route, glitch on unvisited nodes, bracket nodes.
