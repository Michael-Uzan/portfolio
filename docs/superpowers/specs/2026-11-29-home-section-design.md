# Home section

First section of the page: matrix rain, portrait, name, links, and a terminal that types itself. Journey follows it.

## Decisions

- **Rain only on Home.** Journey is plain black. Cheaper on mobile and the path stays readable.
- **Portrait is self-hosted** (`src/assets/profile/`, WebP 320w + 448w). S3/Cloudinary need a network fetch, which fights the offline PWA goal. No third-party origins on this page, so a service worker can precache everything later with no code change.
- **Terminal types once**, holds, cursor keeps blinking. Reduced motion shows the full text instantly.
- **Journey title is now an `h2`** so Home owns the single `h1`.

## Pieces

| File | Job |
| --- | --- |
| `components/Terminal/useTypewriter.utils.ts` | pure step logic, no timers |
| `components/Terminal/useTypewriter.ts` | drives it with timeouts |
| `components/Terminal/Terminal.tsx` | CRT box; full text in `sr-only`, animated copy `aria-hidden`, invisible copy reserves height (no CLS) |
| `content/terminal.ts` | the lines. Edit freely, `terminal.schemas.ts` checks them |
| `config/terminal.config.ts` | typing speeds |
| `features/home/*` | `HomeSection`, `ProfilePhoto`, `HomeLinks`, icons, link data |

Palette tokens `--color-matrix*` and the `text-glow` utility live in `index.css`. Terminal font is VT323, self-hosted and preloaded.

## Known gaps

- The red/grey portrait was not used (off-palette). Only the green one ships.
- Portrait is brightened with a CSS filter (`brightness-[1.8]`); the source image is dark. Re-export a brighter file later if the filter looks off.
- AVIF skipped (no encoder installed); WebP only.
- PWA itself is not added yet.
