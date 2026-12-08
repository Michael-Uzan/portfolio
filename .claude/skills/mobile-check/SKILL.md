---
name: mobile-check
description: Use after any design or layout change, and for every new section or screen, before showing the result to the user. Runs the site on five phones and checks every screenshot.
---

# Mobile check

Every UI change must fit on these five phones (real viewports, browser bars included):

| Phone             | Viewport |
| ----------------- | -------- |
| Galaxy S8         | 360×740  |
| iPhone SE (3rd)   | 375×667  |
| iPhone 15         | 393×659  |
| iPhone 15 Pro Max | 430×739  |
| Galaxy Z Fold 5   | 344×882  |

## Steps

1. Run `pnpm build && pnpm test:mobile` (a preview already on :4173 is reused without a rebuild). On each
   phone it checks that:
   - the whole Home hero fits on the first screen, rabbit included
   - the hero fills at least 70% of the screen height (not tiny on tall phones)
   - no section scrolls sideways
2. It must pass. A failure is a bug in the change, not in the test.
3. Open every screenshot in `test-results/mobile/` with the Read tool. All of them, every phone.
   Look for: clipped or overlapping text, buttons off screen or too small to tap, awkward line
   wraps, content hidden behind other content, broken transitions in the `home-fade` shots.
4. The suite does not screenshot the rabbit seams. When a change touches sections, seams or
   `SectionShell`, also check them on the Galaxy Z Fold 5 (344×882, motion on) with a throwaway Playwright
   script: scroll the `[data-seam="fall"]` seam to mid-fall and the page to its bottom (`land` seam),
   screenshot both, and check the rabbit and trail stay on screen and the rabbit lands upright at the
   seam's bottom.
5. Fix anything you find, run again, and look again.
6. Tell the user which phones you checked and what you fixed.

## New section or screen

Add a check to `e2e/mobile-fit.spec.ts` for what must be visible on its first screen (like the rabbit check).
New sections need `aria-labelledby` so the per-section screenshots pick them up.
