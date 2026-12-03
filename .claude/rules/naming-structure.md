# Naming & structure

## File suffixes

| Suffix                        | Holds                                                                                                              | Example               |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------ | --------------------- |
| `.types.ts`                   | types / interfaces                                                                                                 | `MatrixRain.types.ts` |
| `.consts.ts`                  | values shown on the site (names, titles, links) and fixed value sets (statuses, event names) as `as const` objects | `links.consts.ts`     |
| `.config.ts`                  | behavior / tuning: spacing, fps, breakpoints, route table                                                          | `journey.config.ts`   |
| `.utils.ts`                   | plain functions — no components or hooks (may touch DOM, canvas, GSAP)                                             | `math.utils.ts`       |
| `.schemas.ts`                 | zod schemas                                                                                                        | `journey.schemas.ts`  |
| `.styles.ts` / `.variants.ts` | styles pulled out of a component                                                                                   | `Button.variants.ts`  |
| `.test.ts(x)`                 | tests, next to the file under test                                                                                 | `rain.test.ts`        |

Files in shared folders keep the suffix too: `src/config/journey.config.ts`.

## config vs consts

- config = how the site behaves: `MIN_STATION_SPACING_X = 260`, `MATRIX_RAIN.fps`, `DESKTOP_QUERY`.
- consts = what the site shows: `CONTACT_EMAIL`, `SOCIAL_LINKS`.

## Where constants live

- Tuning values (numbers, easing names, ratios, seeds, which sprites a zone uses) → `.config.ts`.
  Never as a module-level const in a component, a hook or a `.utils.ts`.
- Text the site shows → `src/content/` or `.consts.ts`.
- A pattern or rule (a regex, "is this line masked?") → a named function in `.utils.ts`, not a const.
- A value derived from config (a CSS string built from it) → an exported const in the feature's `.utils.ts`.
- A trivial internal default (`new Set()`, `0`) can stay inline.

## Global vs local

- Used across the project → `src/types`, `src/consts`, `src/config`, `src/utils`.
- Used by one component/feature → next to it with the suffix.
- When a local file gains a second consumer elsewhere, move it to the global folder.
- `src/lib/` holds third-party wrappers only (`cn`).
- Say "utils", not "helpers".

## Folders

- A component gets its own folder once it has sibling files, with an `index.ts` re-export:

  ```text
  components/MatrixRain/
    MatrixRain.tsx  MatrixRain.types.ts  rain.ts  rain.utils.ts  startRain.ts  rain.test.ts  rain.page.test.ts  rain.spots.test.ts  index.ts
  ```

- Single-file components stay flat (`components/Footer.tsx`).
- Feature folders stay flat until ~15 files; then split into subject subfolders (`stackInvaders/engine/`, `loop/`, `arena/`, `hud/`, `overlay/`). The section component stays at the feature root. No `index.ts` barrels inside a feature.
- A module named after its single main export (`buildPath.ts`, `formatPeriod.ts`, `startRain.ts`) may skip the suffix; files that group several types/consts/config/utils must use one.
- Routes live in `src/routes/` (`routes.consts.ts`, `routes.config.ts`).

## Theme

- Fonts, colors and glows live in `src/theme/theme.css` as Tailwind tokens (`text-matrix`, `bg-alert`,
  `box-glow`). Components use the tokens, never raw hex or `rgb()`.
- Canvas code that can't use classes imports the mirrors in `src/theme/colors.ts` / `fonts.ts`;
  `theme.test.ts` fails if they drift from `theme.css`.
- Green roles: `matrix` for text, borders and glows; `matrix-bright` for rain-like light; `matrix-neon`
  for live game signals only (score, healthy hull bar, ship light).
- Exempt: brand colors in `src/content/stack.ts`, and detailed SVG art (the ship's hull).

## Styles

- Tailwind classes inline in the component by default.
- `cva` variants may stay in the component file while small.
- Once large or reused → `Component.variants.ts` / `Component.styles.ts`.

## Names

- Components and their folders: PascalCase (`StationCard.tsx`), except `components/ui/` (shadcn lowercase file names, e.g. `button.tsx`).
- Everything else: camelCase (`buildPath.ts`, `useJourneyTimeline.ts`).
- Constants: SCREAMING_SNAKE_CASE.
