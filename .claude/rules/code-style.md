# Code style

## Functions

- Anything containing JSX (components, render helpers) is an arrow const:

  ```tsx
  export const Footer = () => {
    return <footer>…</footer>;
  };
  ```

- Module-level logic, utils and hooks are function declarations:

  ```ts
  export function round(value: number, decimals: number): number { … }
  export function useWindowSize(): WindowSize { … }
  ```

- Inline callbacks (`.map(x => …)`, `useEffect(() => …)`, event handlers) stay arrows.
- Long inline logic → extract named functions (`createJourneyTimeline`, `stationScrollTop`).
  A hook or component body should read as a short list of named steps.

## Formatting

- Always braces, even for one line:

  ```ts
  if (count <= 1) {
    return 0;
  }
  ```

  Never `if (count <= 1) return 0;`.

- One blank line before `return` (unless it is the first line of the block).
- Prettier owns everything else. Don't hand-format.

## No magic values

- No bare string literals for states, events or data attributes: use an `as const` object and derive the type (`GAME_STATUS.playing`, `type GameStatus = (typeof GAME_STATUS)[keyof typeof GAME_STATUS]`). No TS `enum` (`erasableSyntaxOnly`).
- No unexplained numbers in logic: name them (`dxPx`, `ARENA_FULL_PCT`) or move them to config.

## Types

- Component Props may stay inline in the component file (one small interface).
- Every other type → a `.types.ts` file (see naming-structure.md).
- Test and e2e files may keep small local helper types inline.
- Prefer `interface` for object shapes, `type` for unions and aliases.

## Names

- No single-letter identifiers, except `i` and `j` (loop indexes), `x` and `y` (coordinates),
  `a` and `b` (sort comparators) and `_` (unused). A name says what the value is:

  ```ts
  const eased = easeInOutQuad(progress); // not `p`
  sections.filter((section) => section.visible); // not `(s) =>`
  element.addEventListener('click', (event) => …); // not `(e) =>`
  ```

## Size

- Source files ≤ 200 lines, tests ≤ 300 (ESLint `max-lines`). Split before they sprawl.

## Enforced by ESLint

`curly`, `max-lines`, `@stylistic/padding-line-between-statements` (return),
`id-length` (names), `no-restricted-syntax` (function style, JSX ternary, `.utils.ts` holds functions only). `pnpm lint` must pass with zero warnings.
`curly` is re-enabled after `eslint-config-prettier`, which turns it off.
