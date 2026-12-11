# Workflow

## Branches

- **Never commit or push to `main`.** Every change lives on a branch cut from `origin/main`.
- Names: `feat/<topic>`, `fix/<topic>`, `chore/<topic>`, `refactor/<topic>`, `docs/<topic>`. kebab-case, short.
- Breaking change: same prefix, plus `!` in the commit and PR title (`feat!: …`).

## Process

1. When asked to build something: say what you will do, get a yes, then create the branch.
2. Non-trivial work: spec in `docs/superpowers/specs/`, plan in `docs/superpowers/plans/`.
3. Write the failing test first for logic (utils, hooks, schemas).
4. Before asking to commit (the `pr-ready` skill runs steps 4-6): `pnpm lint && pnpm typecheck && pnpm test && pnpm knip`.
   UI or animation changes: also `pnpm build && pnpm test:e2e`. Playwright reuses a preview already
   running on :4173 without rebuilding, so always `pnpm build` first or the run tests a stale `dist`.
   Any design change or new section/screen: run the `mobile-check` skill (5 phones) and look at every screenshot.
5. **Show the result first** (dev server or screenshot) and wait for approval. Never commit or push before the user has seen it; iterate locally so there are no "commit X, then revert X" pairs.
6. Before committing: check the diff against `CLAUDE.md` and `.claude/rules/`. Update anything it made
   wrong, delete what's stale or already enforced by code/ESLint, and add a rule only if it would have
   prevented a real mistake in this PR. Then check `README.md` by the size of the change (see README below).
7. After approval: commit (Conventional Commits, never skip the pre-commit hook), push, open the PR.
8. Never merge. The user merges; CI must be green.

## Pull requests

```
git push -u origin <branch>
gh pr create --base main --title "<type>: <summary>" --body "<body>"
```

- Title: Conventional Commit style.
- Body: 1-3 short bullets on what changed, a `.claude:` line (what changed there, or "no changes needed"),
  a `README:` line (updated / checked / skipped, and why), then one `Verified:` line (lint, typecheck,
  tests, e2e). No essays, no template headings.

## README

How much README work a change needs:

| Change                                    | README                                                                          |
| ----------------------------------------- | ------------------------------------------------------------------------------- |
| Breaking change, new feature or section   | Add a screenshot and a section or row for it; update diagrams and folder lists. |
| Small feature or update to existing parts | Read the parts it touches and fix only what is now wrong.                       |
| Bug fix                                   | Quick check that nothing in the README is now wrong.                            |
| Small UI tweak (titles, colors, spacing)  | Skip.                                                                           |

Screenshots go in `docs/readme/<desktop|mobile>-<section>.png`, taken from `pnpm build` + preview with
Playwright, after the section's animation has settled:

- desktop: viewport 1440×900, device scale 1
- mobile: viewport 390×664, device scale 3 (1170×1992)

Keep each under ~800 KB, and show it to the user before committing.

## Do

- Keep files ≤ 200 lines; split by responsibility.
- Reuse `src/utils`, `src/config`, `src/consts` before adding new values.
- Remove unused code, kinds and exports instead of keeping them "for later".

## Don't

- Don't add a dependency without a reason in the PR description.
- Don't hard-code tuning numbers in components, and don't keep module-level consts in components, hooks or `.utils.ts` (utils hold functions only) — put them in `config/`, `consts/` or a `.styles.ts` (see naming-structure.md).
- Don't put types, consts or utils in a component file (Props excepted).
- Don't use `eslint-disable` without a comment saying why.

A PostToolUse hook runs `eslint --fix` after every Edit/Write on `.ts(x)`; re-read a file before editing it again. Requires `jq`.
