# Choose-a-pill CTA section — design

## Context
The page ends at Bullet Time with nothing asking the visitor to act. Add a closing section where the visitor
picks a pill: red = email me (hiring), blue = share the site with a friend. Movie wording,
both choices positive. It gets its own entry in the footer nav. All text sits in one file the user can edit. The rain in this section is red on
the left half and blue on the right, made by the **same** MatrixRain (DRY, user requirement).

Decided with user: hands photo + pill images provided (use them); 2 email presets (Full-time role,
"My team is hiring" referral); rain denser in this section; native share with clipboard fallback.

## Design
- Section `SECTION_IDS.choose`, eyebrow `// next action`, title `CHOOSE YOUR CHANNEL`, after BulletTime with
  `RabbitSeam kind=fall`; entry in `SECTION_SHELLS` (fade config, `rainRabbit`) + `FOOTER_NAV` ("Choose a pill").
- Above the image: "This is your last chance. After this, there is no turning back."
- Image: hands photo (pills cut out) → `src/assets/pills/hands-{640,1280,1600}.webp`, `-z-20`, under rain, mask
  edges like Neo. Pills = **SVG capsules** (crisp, animatable glow, exact hit shape) placed in % over the holes
  inside a max-width strip; each is a `Button` (`aria-expanded`, `aria-controls` panel, ≥44px hit area),
  hover/focus/active glow red/blue, idle pulse (none on reduced motion). Picking one dims the other.
- Under each pill a movie line:
  red "You take the red pill: you write to me, and we find out together how deep the rabbit hole goes."
  blue "You take the blue pill: the story doesn't end. You pass it to someone who should see it."
- Terminal panel below (reuse `components/Terminal` + `useTypewriter`), toggled by the pill:
  - Red `$ mail --compose`: preset pills `[ Full-time role ]` `[ My team is hiring ]` (`aria-pressed`) switch
    subject/body; `Open email draft` (anchor `mailto:` built by util); `Copy email` → `> email copied to clipboard`.
  - Blue `$ share --peer`: shows casual message; `Share` (`navigator.share` when present, else copy),
    `Copy message`, `Copy link` → `> link copied to clipboard`. Status lines `aria-live="polite"`.
- Matrix extras (user approved all):
  - Choice feels real: the unpicked pill dims, and the rain on its half fades (band palette alpha per side).
  - Panel opens with typed `Knock, knock.` before the `$` command.
  - Pills made of code, like the poster: SVG capsule clips small falling-glyph columns in its own color
    (CSS-animated glyph columns inside a `clipPath`; static on reduced motion).
  - After `Open email draft`: `> follow the white rabbit.`
  - QR code in the blue panel (site URL) for in-person sharing, blue-on-black, `aria-label`.
    New dep `qrcode` (renders an SVG string at build/runtime, ~small, no canvas); reason goes in the PR.
    Generated once from `SITE_URL`, a `QrCode` component in the feature folder.
- Text: `src/content/choosePill.ts` (+ zod schema in `choosePill.schemas.ts`, checked in `content.test.ts`):
  intro, pill lines, preset labels/subjects/bodies, share message, status lines. `SITE_URL` added to
  `src/consts/links.consts.ts` (also used by share message).

## Phones
- Image always full width (`object-contain` behavior, never cropped at the sides), so both hands + pills show
  on any phone. Crop the empty black top/bottom of the photo to save height.
- Pills are ~35px wide on a 375px screen: each pill's button has an invisible padded hit area ≥48px, plus a
  labeled button row under the image (`Red pill · email me` / `Blue pill · share`) as the easy tap target.
- Pills placed in % of the image box, overlap test at phone/tablet/desktop/ultrawide.

## Images
- Crop black margins, export webp q≈70 at 640/1024/1600 widths with `srcSet` + `sizes`, `loading="lazy"`,
  `decoding="async"` (section is last). Mostly-black photo → expect ~20–40 KB on phones. Pills are SVG (≈1 KB).
- Cool blue color grade baked into the webp at export (ImageMagick/sharp script in scratchpad, not a CSS
  `filter`: a filter would lift the `-z-20` image above the rain and cost every frame).
- Edges fade to black with a CSS `mask-image` (radial + edge gradients, same way as the Neo photo), so it blends
  into the page at any width. Mask values in the feature config.
- Report real file sizes after export.

## Pill motion
- Each SVG pill floats slowly: small rotation sway (±~6°) + 2–3px drift, long ease-in-out loop, red and blue
  out of phase. GSAP via `useGSAP` (scope), values in feature config. Pauses off-screen; none on reduced motion.
- Hover/focus: glow grows; chosen pill pulses brighter, unpicked one dims and stops moving.

## State
- Choice stays until the visitor changes it or reloads: tap same pill = close panel (both pills + both rain
  halves back to full); tap the other pill = switch. Scrolling away and back keeps it.
- Chosen email preset stays too. Only the status lines (`> email copied…`) clear after `FOOTER.copiedMs`.

## Rain (one component, no duplication)
- Generalize the "short columns bounded to home" mechanism into **bands**: a band = page-space range from an
  element (`[data-rain-home]`, new `[data-rain-band]`) + density + color rule. Home band = today's behavior.
- `MATRIX_RAIN.bands` config: home (green), pills (`density`, `palette: {left:'#ef4444', right:'#3b82f6'}`).
- `drawFrame`: trail color from `trailColorFor(column)` (band palette by column x vs width/2; long columns keep
  green, or take the band color while inside it). Head stays white. `measureBounds` measures all bands.
- Tests: rain.utils tests for band measurement + color pick; existing rain tests stay green.

## Shared code moves
- `copyText` → `src/utils/clipboard.utils.ts`; `useCopyEmail` → `src/hooks/useCopyStatus.ts` (`copy(text)`);
  Footer switches to them.
- New utils (TDD): `buildMailto(email, subject, body)`, `shareOrCopy(data)` / `canNativeShare()`.

## Steps
1. Branch `feat/choose-pill` from origin/main; spec `docs/superpowers/specs/2026-12-08-choose-pill-design.md`, plan doc.
2. Failing tests → utils (mailto, share, rain bands, content schema).
3. Rain bands refactor (home behavior unchanged).
4. Move clipboard util/hook, update Footer.
5. Assets: convert hands PNG → webp sizes (cwebp/sips); SVG pills.
6. Section components in `src/features/choosePill/` (section, pills, panel, presets); HomePage + seam; footer nav.
7. Text in content file; show user the share/email copy for edits.

## Verification
- `pnpm lint && pnpm typecheck && pnpm test`; `pnpm build && pnpm test:e2e` (axe clean; e2e: click red → mailto
  href has subject; click blue → copy status; footer link scrolls to section).
- Floating pills overlap test at phone/tablet/desktop/ultrawide.
- `mobile-check` skill, inspect all 5 screenshots; check on a real phone that Share opens the native sheet.
- Show in dev server, wait for approval before commit/PR.
