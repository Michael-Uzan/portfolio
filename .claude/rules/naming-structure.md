# Naming & structure

## File suffixes

| Suffix                        | Holds                                                                                                              | Example               |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------ | --------------------- |
| `.types.ts`                   | types / interfaces                                                                                                 | `MatrixRain.types.ts` |
| `.consts.ts`                  | values shown on the site (names, titles, links) and fixed value sets (statuses, event names) as `as const` objects | `links.consts.ts`     |
| `.config.ts`                  | behavior / tuning: spacing, fps, breakpoints, route table                                                          | `journey.config.ts`   |
| `.utils.ts`                   | functions only — no components, hooks or module-level `const`/`let` (may touch DOM, canvas, GSAP)                  | `math.utils.ts`       |
| `.schemas.ts`                 | zod schemas                                                                                                        | `journey.schemas.ts`  |
| `.styles.ts` / `.variants.ts` | styles pulled out of a component                                                                                   | `Button.variants.ts`  |
| `.test.ts(x)`                 | tests, next to the file under test                                                                                 | `rain.test.ts`        |

Files in shared folders keep the suffix too: `src/config/journey.config.ts`.

## config vs consts

- config = how the site behaves: `MIN_STATION_SPACING_X = 260`, `MATRIX_RAIN.fps`, `DESKTOP_QUERY`.
- consts = what the site shows: `CONTACT_EMAIL`, `SOCIAL_LINKS`.

## Where constants live

- Tuning values (numbers, easing names, ratios, seeds, which sprites a zone uses) → `.config.ts`.
  Never as a module-level const in a component or a hook.
- Text the site shows → `src/content/` or `.consts.ts`.
- A pattern or rule (a regex, "is this line masked?") → a named function in `.utils.ts`, not a const.
- `.utils.ts` holds functions only: no module-level `const` or `let`, exported or not. That includes
  `const { a, b } = CONFIG;`: write `CONFIG.a` inline, or destructure inside the function.
- A value derived from config (a CSS string, a split array, a joined path, an `Object.fromEntries` map) →
  exported from the `.config.ts` (or `.consts.ts`) that holds its source value.
- A style object built from config → `<name>.styles.ts` next to the component.
- A fixed value set a util needs (initial state, allowed modes) → the matching `.consts.ts`, or `.config.ts` if it is tuning.
- A trivial internal default (`new Set()`, `0`) can stay inline.

## Global vs local

- Used across the project → `src/types`, `src/consts`, `src/config`, `src/utils`.
- Used by one component/feature → next to it with the suffix.
- Exception: feature tuning lives in `src/config/<feature>.config.ts` even with one consumer, because content and
  `sectionShell.config` read it. Shared components may keep a local `<name>.config.ts` (`Footer/footer.config.ts`).
- When a local file gains a second consumer elsewhere, move it to the global folder.
- `src/lib/` holds third-party wrappers only (`cn`, GSAP plugin setup).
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

## Styles

- Tailwind classes inline in the component by default.
- `cva` variants may stay in the component file while small.
- Once large or reused → `Component.variants.ts` / `Component.styles.ts`.

## Names

- Components and their folders: PascalCase (`StationCard.tsx`), except `components/ui/` (shadcn lowercase file names, e.g. `button.tsx`).
- Everything else: camelCase (`buildPath.ts`, `useJourneyTimeline.ts`).
- Constants: SCREAMING_SNAKE_CASE.
