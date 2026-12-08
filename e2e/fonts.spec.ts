import { expect, test } from '@playwright/test';

const INLINED_FAMILIES = ['Bebas Neue', 'VT323'];

test('display and terminal fonts need no font request', async ({ page }) => {
  // A font that needs its own request can lose the race on a phone and change between reloads.
  await page.route('**/*.woff2', (route) => route.abort());
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  for (const family of INLINED_FAMILIES) {
    await expect
      .poll(
        () =>
          page.evaluate(
            (name) =>
              [...document.fonts].find((face) => face.family.replaceAll('"', '') === name)?.status,
            family,
          ),
        { message: family },
      )
      .toBe('loaded');
  }
});
