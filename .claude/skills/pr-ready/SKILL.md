---
name: pr-ready
description: Use before asking to commit or opening a PR in this repo. Runs the checks, compares the diff with the rules and README, and drafts the PR body.
---

# PR ready

Runs `.claude/rules/workflow.md` steps 4 to 6 in order, then drafts the PR. It drafts and shows; it never
commits, pushes or merges.

Look at the whole change first: `git status` and `git diff origin/main` (untracked files are not in the diff,
so read them too).

## 1. Checks

```
pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm knip
```

If the change touches UI or animation, also run `pnpm build && pnpm test:e2e`, then the `mobile-check` skill.

A failure stops here: fix it and start again.

## 2. Rules

Compare the diff with `CLAUDE.md` and `.claude/rules/`. Update what the change made wrong, delete what is
stale or already enforced by code or ESLint, and add a rule only if it would have prevented a real mistake in
this change.

## 3. README

Pick the row that matches the change in the README table in `workflow.md`, and do what it says. New
screenshots are shown to the user before they are committed.

## 4. PR draft

Show the user the title and body:

- Title: Conventional Commit style (`<type>: <summary>`, `!` for a breaking change).
- Body, with no headings:

```
- <what changed, 1-3 short bullets>

.claude: <what changed there, or "no changes needed">
README: <updated / checked / skipped, and why>

Verified: <lint, typecheck, tests, e2e: only what actually ran>

<attribution line>
```

A new dependency gets its reason in a bullet.

Then wait. Commit, push and `gh pr create` only after the user approves the result.
