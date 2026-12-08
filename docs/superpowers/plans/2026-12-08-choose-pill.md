# Choose-a-Pill CTA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A closing "CHOOSE YOUR CHANNEL" section where the red pill opens an email terminal and the blue pill opens a share terminal, over hands that blend into black, with the page rain red on the left half and blue on the right.

**Architecture:** The one `MatrixRain` gains *bands*: page regions marked `[data-rain-band]` that get their own extra short columns and a left/right trail palette (home keeps today's behavior). The feature lives in `src/features/choosePill/`, text in `src/content/choosePill.ts`, tuning in `src/config/choosePill.config.ts`. Clipboard code moves out of Footer so both use it.

**Tech Stack:** React 19, TS strict, Tailwind 4, GSAP/useGSAP, zod 4, Vitest + RTL, Playwright + axe, new dep `qrcode`.

**Spec:** `docs/superpowers/specs/2026-12-08-choose-pill-design.md`

## Global Constraints

- Follow `.claude/rules/*`: arrow consts for JSX, function declarations otherwise, ternary-with-null, no magic values, `.utils.ts` functions only, files ≤ 200 lines (tests ≤ 300), no single-letter names.
- `src/components/MatrixRain/rain.ts` is 186 lines: band code goes in new files, not there.
- One rain component. No second canvas, no copied draw loop.
- Red `#ef4444`, blue `#3b82f6` (add as `--color-pill-red` / `--color-pill-blue` in `src/index.css`).
- Section: eyebrow `// next action`, title `CHOOSE YOUR CHANNEL`. Footer label `Choose a pill`.
- Site URL `https://michael-uzan-dev.vercel.app/`.
- Image under rain at `-z-20`; no CSS `filter` on it or its wrapper; no `isolate`/opaque bg on the section.
- Actions on `click`. Pills ≥ 48px hit area. Reduced motion: no sway, no glyph fall, no pulse; rain tint still shows.
- State: choice stays until changed/reload; same pill again closes; status lines clear after `COPY.copiedMs`.
- **No commits until the user has seen and approved the result** (`.claude/rules/workflow.md`). The "Commit" steps
  below mean: run the checks and note the message; after approval, commit in that order (one commit per task).

## Review Focus

1. Email subject/body with `&`, `—`, `?`, newlines must survive `mailto:` → `encodeURIComponent`, never `URLSearchParams` (it writes spaces as `+`, which mail apps show literally). Test in Task 3.
2. User cancels the native share sheet → `navigator.share` rejects with `AbortError`: no copy fallback, no "failed" line. Test in Task 3.
3. Clipboard missing (phone on `http://192.168…` dev URL) → `> copy failed`, no throw. Test in Task 1.
4. Band moves when content above resizes (lazy images, fonts) → rain follows: body ResizeObserver remeasures bands. Test in Task 2 (`rebound` moves band columns).
5. Choice flip while panel open (red → blue) → rain dims the other half immediately, focus stays on the pressed pill. Test in Task 5.

---

### Task 1: Shared clipboard status

**Files:**
- Create: `src/utils/clipboard.utils.ts`, `src/utils/clipboard.utils.test.ts`, `src/hooks/useCopyStatus.ts`, `src/hooks/useCopyStatus.test.ts`, `src/consts/copy.consts.ts`, `src/types/copy.types.ts`, `src/config/copy.config.ts`
- Modify: `src/components/Footer/footer.utils.ts` (drop `copyText`), `footer.consts.ts` (drop `COPY_STATUS`, keep `COPY_MESSAGE`), `footer.types.ts` (drop `CopyStatus`), `footer.config.ts` (drop `copiedMs`), `FooterContact.tsx` + its test
- Delete: `src/components/Footer/useCopyEmail.ts`

**Interfaces:**
- Produces: `copyText(text: string): Promise<boolean>`; `COPY_STATUS = { idle, copied, failed }`; `type CopyStatus`; `COPY = { copiedMs: 2000 }`; `useCopyStatus(): { status: CopyStatus; copy: (text: string) => void; report: (status: CopyStatus) => void }` (`report` lets share set status without copying).

- [ ] Step 1: Move existing `copyText` tests (if any in footer tests) and add `clipboard.utils.test.ts`: resolves `true` when `writeText` resolves; `false` when `navigator.clipboard` is undefined; `false` when `writeText` rejects.
- [ ] Step 2: `useCopyStatus.test.ts` (fake timers): `copy('x')` → `status === 'copied'`; after `COPY.copiedMs` → `'idle'`; second copy at `copiedMs - 100` restarts the timer; clipboard missing → `'failed'`; `report('copied')` sets status and also resets after `copiedMs`.
- [ ] Step 3: Run `pnpm vitest run src/utils/clipboard src/hooks/useCopyStatus` → FAIL (modules missing).
- [ ] Step 4: Implement by moving the code (same logic as `useCopyEmail`, `copy` takes the text). Footer calls `copy(CONTACT_EMAIL)`.
- [ ] Step 5: `pnpm vitest run src/utils src/hooks src/components/Footer` → PASS; `pnpm lint && pnpm typecheck`.
- [ ] Step 6: Commit `refactor: share clipboard copy status between footer and sections`.

### Task 2: Rain bands (tinted, denser regions)

**Files:**
- Create: `src/components/MatrixRain/rainBands.ts`, `rainBands.dom.utils.ts`, `rainBands.test.ts`
- Modify: `MatrixRain.types.ts`, `rain.ts` (`top` on columns, restart at `top`), `rain.utils.ts` (`drawFrame` trail style, `measureBounds` returns bands), `startRain.ts` (pass bands, MutationObserver), `src/config/matrixRain.config.ts`, `src/consts/rain.consts.ts` (new)

**Interfaces:**
- Produces:
  - `RAIN_SIDE = { left: 'left', right: 'right' } as const`, `type RainSide` (consts/types files).
  - `interface RainBand { top: number; bottom: number; dim: RainSide | null }` (page px).
  - `RainColumn.top: number` — page px where a short column restarts (home columns `0`; band columns `band.top`). `RainColumn.band: number` — index into bands, `-1` for home/long columns.
  - `RainBounds { home: number; bands: RainBand[] }`.
  - `MATRIX_RAIN.band = { selector: '[data-rain-band]', dimAttr: 'rainDim', ratio: 0.35, palette: { left: '#ef4444', right: '#3b82f6' }, dimAlpha: 0.15 }`.
  - `createBandColumns(width: number, band: RainBand, index: number, random?: Random): RainColumn[]` — reuses `layoutColumns` + `pickEvenly(count, band.ratio, 1)`, short columns with `top = band.top`, `bound = band.bottom`, `y` random inside the band.
  - `trailStyle(x: number, pageY: number, width: number, bands: readonly RainBand[]): { color: string; alpha: number }` — inside a band: palette by `x < width / 2`, alpha `dimAlpha` on the `dim` side else `1`; outside: `MATRIX_RAIN.trailColor`, `1`.
  - `measureBands(): RainBand[]` (DOM: `getBoundingClientRect` + `scrollY`, `dataset.rainDim`).
  - `RainState` gains `bands: RainBand[]`; `createRain({ width, home, bands })`; `rebound(rain, bounds, width, random?)` rebuilds band columns when a band's `top`/`bottom` changed, otherwise only updates `dim`.

- [ ] Step 1: `rainBands.test.ts` (seeded random from existing tests):
  - `trailStyle(10, 500, 1000, [{top:400,bottom:900,dim:null}])` → `{ color:'#ef4444', alpha:1 }`; x `600` → blue; pageY `100` → `{ color: MATRIX_RAIN.trailColor, alpha: 1 }`; with `dim:'left'`, x `10` → alpha `MATRIX_RAIN.band.dimAlpha`.
  - `createBandColumns(1000, band, 0)`: every column `long === false`, `top === 400`, `bound === 900`, `y * fontSize` in `[400, 900)`, count ≈ `ratio` of layout (≥ 1).
  - `stepRain` on a band column past `bound` with `random = () => 0` → `y === top / fontSize`.
  - `rebound` with the band moved to `top: 600, bottom: 1100` → band columns have `top 600`; home columns untouched; same positions → only `dim` changes.
- [ ] Step 2: Existing rain tests: update `createRain` calls to pass `bands: []`; must still pass with identical home behavior.
- [ ] Step 3: Run `pnpm vitest run src/components/MatrixRain` → new tests FAIL.
- [ ] Step 4: Implement. In `drawFrame`, replace the fixed `fillStyle = trailColor` with `trailStyle(x, headY_page - i*fontSize, width, rain.bands)` per glyph (set `fillStyle` only when the color changes; multiply `globalAlpha` by its alpha). Head stays white. In `startRain`, add `MutationObserver` on `document.body` with `{ subtree: true, attributeFilter: ['data-rain-dim'] }` → same `resize`-path remeasure (no canvas resize).
- [ ] Step 5: `pnpm vitest run src/components/MatrixRain` → PASS; `pnpm lint && pnpm typecheck`.
- [ ] Step 6: Commit `feat: let the page rain tint and thicken marked bands`.

### Task 3: Text, site URL, mailto and share utils

**Files:**
- Create: `src/content/choosePill.ts`, `src/content/choosePill.schemas.ts`, `src/types/choosePill.types.ts`, `src/features/choosePill/choosePill.utils.ts`, `choosePill.utils.test.ts`, `src/features/choosePill/choosePill.consts.ts`
- Modify: `src/consts/links.consts.ts` (`SITE_URL`), `src/content/content.test.ts`

**Interfaces:**
- Produces:
  - `PILL = { red: 'red', blue: 'blue' } as const`, `type Pill`; `MAIL_PRESET = { role: 'role', referral: 'referral' } as const`, `type MailPreset`.
  - `choosePill` content object (type from `z.infer<typeof choosePillSchema>`), exact copy:
    - `intro`: `This is your last chance. After this, there is no turning back.`
    - `pills.red`: `{ label: 'Red pill · email me', line: "You take the red pill: you write to me, and I show you how deep the rabbit hole goes.", command: '$ mail --compose' }`
    - `pills.blue`: `{ label: 'Blue pill · share', line: "You take the blue pill: the story doesn't end. You pass it to someone who should see it.", command: '$ share --peer' }`
    - `knock`: `Knock, knock.`
    - `presets.role`: `{ label: '[ Full-time role ]', subject: 'Full-Stack & Agentic AI Opportunity — Michael Uzan', body: "Hi Michael,\n\nI saw your portfolio and I'd like to talk about a role on our team.\n\nRole:\nTeam / company:\nLocation / remote:\n\nWhen is a good time for a quick call?\n" }`
    - `presets.referral`: `{ label: '[ My team is hiring ]', subject: 'My team is hiring — intro?', body: "Hey Michael,\n\nI came across your portfolio and my team has an opening that could fit you.\n\nCompany:\nRole:\nLink to the job:\n\nWant me to refer you or set up an intro?\n" }`
    - `share`: `{ title: 'Michael Uzan · Full-Stack & Agentic AI', message: "Found a dev portfolio you have to scroll through: Matrix rain, a white rabbit, you shoot bugs to unlock his stack 😄 Michael Uzan, Full-Stack & Agentic AI." }` (URL appended by util)
    - `actions`: `{ openDraft: 'Open email draft', copyEmail: 'Copy email', share: 'Share', copyMessage: 'Copy message', copyLink: 'Copy link', qrLabel: 'QR code for the portfolio link' }`
    - `status`: `{ emailCopied: '> email copied to clipboard', linkCopied: '> link copied to clipboard', messageCopied: '> message copied to clipboard', shared: '> shared. welcome to the real world.', draftOpened: '> follow the white rabbit.', failed: '> copy failed' }`
  - `buildMailto(email: string, subject: string, body: string): string` → `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`.
  - `shareText(message: string, url: string): string` → `${message} ${url}`.
  - `canNativeShare(): boolean` → `typeof navigator.share === 'function'`.
  - `SHARE_RESULT = { shared, copied, cancelled, failed } as const`, `type ShareResult`.
  - `shareOrCopy(data: { title: string; text: string; url: string }): Promise<ShareResult>` — native share when present (`AbortError` → `cancelled`, other error → fall back to copy); else `copyText(text)` → `copied` / `failed`.

- [ ] Step 1: Tests: `buildMailto` output contains `subject=Full-Stack%20%26%20Agentic%20AI%20Opportunity%20%E2%80%94%20Michael%20Uzan` and `%0A` for newlines, no `+`; `shareOrCopy` with mocked `navigator.share` resolving → `shared`; rejecting `new DOMException('', 'AbortError')` → `cancelled` and clipboard not called; no `navigator.share` + clipboard ok → `copied`; no share + no clipboard → `failed`. `content.test.ts`: `choosePillSchema.safeParse(choosePill)` passes; empty subject fails.
- [ ] Step 2: Run → FAIL. Step 3: implement. Step 4: run → PASS, lint, typecheck.
- [ ] Step 5: Commit `feat: add choose-pill copy, mailto and share utils`.

### Task 4: Assets (graded hands photo, QR dependency)

**Files:**
- Create: `src/assets/pills/hands-{640,1024,1600}.webp`, `src/config/choosePill.config.ts`
- Modify: `package.json` / `pnpm-lock.yaml` (`qrcode`, `@types/qrcode`)

**Interfaces:**
- Produces in `choosePill.config.ts`: `HANDS_IMAGE = { width, height }` (after crop); `PILL_SPOTS = { red: { leftPct, topPct, widthPct, rotateDeg }, blue: {…} }` measured on the cropped image (source 1600×900: red hole centre ≈ (450,420), ≈150px wide, ≈ −20°; blue ≈ (1205,478), ≈160px wide, ≈ +20°; convert after crop); `HANDS_FADE_MASK` (radial + edge linear gradients, values named); `PILL_SWAY = { rotateDeg: 6, driftPx: 3, durationS: 4.5, phaseS: 1.8, ease: 'sine.inOut' }`; `PILL_HIT_MIN_PX = 48`; `CHOOSE_FADE = SCROLL_FADE`.

- [ ] Step 1: Grade + crop in scratchpad (not the repo): `cd <scratchpad> && npm i sharp`, script reads `~/Downloads/the-matrix-red-pill-header.png`, crops the black top/bottom (keep hands with ≈20px margin), applies a cool tint (`.tint` / `.recomb` toward blue, slight desaturate, darken), writes webp q70 at 640/1024/1600 widths into `src/assets/pills/`. Keep the cut-out holes black.
- [ ] Step 2: Look at the 1600 output (Read tool) and report file sizes (`ls -l`). Target 640 ≤ 40 KB.
- [ ] Step 3: Measure hole centres on the cropped image and fill `PILL_SPOTS`.
- [ ] Step 4: `pnpm add qrcode && pnpm add -D @types/qrcode`.
- [ ] Step 5: Commit `chore: add graded hands photo and qrcode`.

### Task 5: Choose-pill section

**Files (all in `src/features/choosePill/`):**
- `ChoosePillSection.tsx` — shell, band marker, stage, intro, labeled buttons, panel; holds `pill: Pill | null` and `preset: MailPreset` state.
- `PillStage.tsx` — `<img>` (srcSet, `sizes="(min-width: 1024px) 1024px, 100vw"`, lazy, mask) in a `max-w-5xl` box with aspect ratio of `HANDS_IMAGE`, `-z-20` own ref; the two `PillButton`s placed by `PILL_SPOTS`.
- `PillButton.tsx` — `Button variant="ghost" size="none"`, `aria-expanded`, `aria-controls="choose-pill-panel"`, `aria-label` from content label; inner SVG capsule (rounded rect, gradient body, highlight, glow `drop-shadow` on the SVG only) with a `clipPath` holding 3–4 glyph columns that fall via CSS keyframes (`choosePill.css`); data attr for chosen/dimmed styling; padded so hit area ≥ `PILL_HIT_MIN_PX`.
- `usePillSway.ts` — `useGSAP` (scope = stage) yoyo sway per pill out of phase; paused when not in view (`useInView`); disabled on reduced motion; the dimmed pill's tween paused.
- `PillPanel.tsx` — renders `Terminal` with `[knock, command]` lines (`key` on pill so it retypes on switch) + `MailActions` or `ShareActions` + `<p role="status" aria-live="polite">` for the status line.
- `MailActions.tsx` — preset toggles (`aria-pressed`), `<a href={buildMailto(...)}>` styled as Button (`asChild`) whose click reports `draftOpened`, copy email.
- `ShareActions.tsx` — message preview, Share (`shareOrCopy` → status; `cancelled` shows nothing), Copy message, Copy link, `QrCode`.
- `QrCode.tsx` — `QRCode.toString(SITE_URL, { type: 'svg', color: { dark: '#3b82f6', light: '#000000' }, margin: 1 })` in an effect into state; `role="img"` + `aria-label`.
- `ChoosePillSection.test.tsx`, `choosePill.css`, `choosePill.types.ts` as needed.

**Interfaces:**
- Consumes: Tasks 1–4 exports; `Terminal` (`lines`, `label`); `SectionShell` (`config`, `sectionRef`, `fadeRefs`); `useInView`, `usePrefersReducedMotion`.
- Produces: `ChoosePillSection` (no props). Band marker: `<div aria-hidden data-rain-band data-rain-dim={dimSide ?? ''} className="pointer-events-none absolute inset-0" />` where `dimSide` = `left` when blue chosen, `right` when red chosen (red pill sits on the left).

- [ ] Step 1: `ChoosePillSection.test.tsx`: renders heading `CHOOSE YOUR CHANNEL`; clicking red pill → panel shows `$ mail --compose`, red `aria-expanded=true`, link href starts with `mailto:michael.uzan3@gmail.com?subject=Full-Stack`; clicking `[ My team is hiring ]` → href has `My%20team%20is%20hiring`, `aria-pressed` flips; red again → panel gone; red then blue → panel shows `$ share --peer` and band `data-rain-dim === 'left'` (Review Focus 5); Share with mocked `navigator.share` called with `{ title, text, url: SITE_URL }`; Copy link → status `> link copied to clipboard`; QR has `role="img"` with label.
- [ ] Step 2: Run → FAIL. Step 3: implement components. Step 4: run → PASS; `pnpm lint && pnpm typecheck`.
- [ ] Step 5: Commit `feat: add choose-a-pill section`.

### Task 6: Wire into page and footer, e2e

**Files:**
- Modify: `src/consts/sections.consts.ts` (`SECTION_IDS.choosePill = 'choose-pill'`, heading `{ id: 'choose-pill-title', eyebrow: '// next action', title: 'CHOOSE YOUR CHANNEL' }`), `src/config/sectionShell.config.ts` (entry: `headingPlacement: shell`, `eyebrowRabbit: hop`, `rainRabbit: both`, `fade: CHOOSE_FADE`), `src/pages/HomePage.tsx` (`<RabbitSeam kind={SEAM_KIND.fall} />` + `<ChoosePillSection />` after Bullet Time), `src/components/Footer/footer.consts.ts` (`{ label: 'Choose a pill', sectionId: SECTION_IDS.choosePill }` last), footer tests that count nav items
- Create: `e2e/choosePill.spec.ts`, pill spacing test in `src/features/choosePill/pillSpots.test.ts`

- [ ] Step 1: `pillSpots.test.ts`: at widths 375, 768, 1280, 2560 the two pill boxes (from `PILL_SPOTS` × stage width, hit area ≥ 48px) do not overlap and stay inside the stage.
- [ ] Step 2: `e2e/choosePill.spec.ts`: footer link `Choose a pill` scrolls to `#choose-pill`; click red → `Open email draft` has `mailto:` href; click blue → `Copy link` (grant clipboard permission) → status text; axe scan covers the section (existing `a11y.spec.ts` scans whole page — confirm it reaches the bottom).
- [ ] Step 3: `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e` → all green.
- [ ] Step 4: Run the `mobile-check` skill; read all 5 screenshots: both hands and both pills visible, labeled buttons reachable, no overflow.
- [ ] Step 5: Start `pnpm dev`, show the user (screenshots + local URL), wait for approval. Then check `.claude/` rules/CLAUDE.md against the diff (add the choose-pill section to the CLAUDE.md overview and the rain-band note to react-ui.md Motion), commit `feat: wire choose-a-pill into the page and footer`. No push before approval.
