# Unique Eyebrow Rabbits Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give every section's `// eyebrow` line its own rabbit by adding decode, zap and choose.

**Architecture:** One component plus one CSS file per new rabbit in `src/components/SectionShell/heading/`, following `EyebrowPeek` / `EyebrowHop`. State comes from the existing `useEyebrowState`; timing comes from `EYEBROW_RABBIT_TUNING` through CSS vars.

**Tech Stack:** React 19, TypeScript, plain CSS keyframes, lucide-react, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-11-eyebrow-rabbits-design.md`

## Global Constraints

- Mapping: About = decode, Bullet Time = peek, Stack Invaders = zap, Projects = hop, Journey = trail, Choose pill = choose. Project pages keep hop.
- Do not change how hop, peek or trail look.
- 16px gray rabbit, about 2s, ends still, right after the eyebrow text.
- The element with `data-eyebrow-rabbit` carries `data-state` and sits inside `aria-hidden="true"`.
- Extras (glyphs, bug, beam, bits) are `opacity: 0` by default and animate only under `[data-state='play']`, so `hidden` and `rest` show none of them.
- No new dependencies. Tuning values in `src/config/rabbit.config.ts`.
- No commit until the user has seen the result (`.claude/rules/workflow.md`): one commit at the end of Task 4.

## Review Focus

- Reduced motion: only a still gray rabbit, no stray glyph, bug or beam.
- Narrow phone (344px): zap's bug and choose's side hops cause no horizontal scroll.
- Scroll away and back: each animation restarts from the beginning, no leftover colour or burst.
- Choose lifts above the text on its side hops, so it never covers eyebrow letters.
- Decode's flickering glyphs are never read by a screen reader.

---

### Task 1: Decode (About)

**Files:**
- Create: `src/components/SectionShell/heading/EyebrowDecode.tsx`, `eyebrowDecode.css`
- Modify: `src/consts/rabbit.consts.ts`, `src/config/rabbit.config.ts`, `heading/eyebrow.styles.ts`, `heading/EyebrowRabbitIcon.tsx`, `src/config/sectionShell.config.ts` (about)
- Test: `heading/SectionHeading.test.tsx`

**Interfaces:**
- Produces: `EYEBROW_RABBIT.decode = 'decode'`; `EYEBROW_RABBIT_TUNING.decodeMs: 1800` and `playRootMargin.decode: '0px'`; `EYEBROW_DECODE_GLYPHS: { glyph: string; delayMs: number }[]` (6 entries, katakana and digits, evenly spread over the first 70% of `decodeMs`); CSS var `--eyebrow-decode-ms` in `EYEBROW_RABBIT_STYLE`.

- [ ] **Step 1: Write the failing test** (the existing `it.each` over `EYEBROW_RABBIT` covers rest and play)

```tsx
it('decode rabbit flickers through each configured glyph', () => {
  const { container } = render(<SectionHeading {...HEADING} rabbit={EYEBROW_RABBIT.decode} />);
  const glyphs = container.querySelectorAll('.eyebrow-decode-glyph');

  expect(glyphs).toHaveLength(EYEBROW_DECODE_GLYPHS.length);
  expect(glyphs[0]?.closest('[aria-hidden="true"]')).not.toBeNull();
});
```

- [ ] **Step 2:** `pnpm test SectionHeading` → FAIL (`EYEBROW_DECODE_GLYPHS` not exported).
- [ ] **Step 3: Implement** `export const EyebrowDecode = () => …`. A 16px relative slot (`aria-hidden`) holding the glyph spans stacked on top of each other, each shown for its step, and the rabbit, which fades in at 70% with a green (`var(--color-matrix)`) drop-shadow flash that fades out by 100%. In `EyebrowRabbitIcon`, replace the `if` chain with a `Record<EyebrowRabbit, ComponentType>` lookup. Set `about.eyebrowRabbit` to `EYEBROW_RABBIT.decode`.
- [ ] **Step 4:** `pnpm test SectionHeading` → PASS.

### Task 2: Zap (Stack Invaders)

**Files:**
- Create: `heading/EyebrowZap.tsx`, `eyebrowZap.css`
- Modify: same shared files as Task 1; `sectionShell.config.ts` (stackInvaders); `src/features/stackInvaders/StackInvadersSection.test.tsx:124`
- Test: `heading/SectionHeading.test.tsx`

**Interfaces:**
- Produces: `EYEBROW_RABBIT.zap = 'zap'`; `EYEBROW_RABBIT_TUNING.zapMs: 2200`, `zapReachPx: 28` (bug's distance right of the rabbit), `playRootMargin.zap: '0px'`; `EYEBROW_ZAP_BITS: { xPx: number; yPx: number }[]` (4 directions); CSS var `--eyebrow-zap-ms`, `--eyebrow-zap-reach`.

- [ ] **Step 1: Write the failing test**, and change the Stack Invaders assertion from `.eyebrow-hop` to `.eyebrow-zap`

```tsx
it('zap rabbit has a bug to shoot and one bit per burst direction', () => {
  const { container } = render(<SectionHeading {...HEADING} rabbit={EYEBROW_RABBIT.zap} />);

  expect(container.querySelector('.eyebrow-zap-bug')).not.toBeNull();
  expect(container.querySelectorAll('.eyebrow-zap-bit')).toHaveLength(EYEBROW_ZAP_BITS.length);
});
```

- [ ] **Step 2:** `pnpm test SectionHeading StackInvadersSection` → FAIL.
- [ ] **Step 3: Implement** `EyebrowZap`: a 16px relative slot with class `eyebrow-zap`; the rabbit sits still. Timeline: 0–45% a 10px lucide `Bug` crawls from `reach + 10px` to `reach`; 50–60% a 2px green beam grows from the rabbit to the bug, with a small rabbit recoil; at 60% the bug vanishes and the bits fly out and fade by 100%. Extras are absolutely positioned so they take no layout width.
- [ ] **Step 4:** same command → PASS.

### Task 3: Choose (Choose pill)

**Files:**
- Create: `heading/EyebrowChoose.tsx`, `eyebrowChoose.css`
- Modify: same shared files; `sectionShell.config.ts` (choosePill)
- Test: `src/config/sectionShell.config.test.ts` (create)

**Interfaces:**
- Produces: `EYEBROW_RABBIT.choose = 'choose'`; `EYEBROW_RABBIT_TUNING.chooseMs: 2400`, `chooseHopPx: 14`, `chooseLiftPx: 14`, `playRootMargin.choose: '0px'`; CSS vars `--eyebrow-choose-ms`, `--eyebrow-choose-hop`, `--eyebrow-choose-lift`.

- [ ] **Step 1: Write the failing test**

```ts
it('gives every section its own eyebrow rabbit', () => {
  const rabbits = Object.values(SECTION_SHELLS).map((shell) => shell.eyebrowRabbit);

  expect(new Set(rabbits).size).toBe(rabbits.length);
});
```

- [ ] **Step 2:** `pnpm test sectionShell.config` → FAIL (choosePill and projects both hop).
- [ ] **Step 3: Implement** `EyebrowChoose`: keyframes from the seat: arc to `(-hop, -lift)` facing left (`scaleX(-1)`) in `var(--color-pill-red)`, hold; arc to `(+hop, -lift)` facing right in `var(--color-pill-blue)`, hold; back to `(0, 0)` in the gray from `RABBIT_COLORS.gray`.
- [ ] **Step 4:** `pnpm test` → all PASS.

### Task 4: Verify, show, commit

**Files:**
- Modify: `CLAUDE.md` (the "tiny peek/hop/trail rabbit" wording), `README.md` only if it names the eyebrow animations

- [ ] **Step 1:** `pnpm lint && pnpm typecheck && pnpm test` → clean.
- [ ] **Step 2:** `pnpm build && pnpm test:e2e` → all pass.
- [ ] **Step 3:** Run the `mobile-check` skill and look at every screenshot.
- [ ] **Step 4:** In the browser, check each Review Focus line: reduced motion, 344px width, replay on re-entry.
- [ ] **Step 5:** Update `CLAUDE.md` wording, show the user the running result, wait for approval.
- [ ] **Step 6:** After approval, commit (spec, plan, code) as `feat: give each section its own eyebrow rabbit`, push, open the PR.
