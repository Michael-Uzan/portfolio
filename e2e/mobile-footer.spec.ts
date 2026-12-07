import { expect, test } from '@playwright/test';
import { shotPath } from './mobile.utils.ts';

const SETTLE_MS = 800;

test('the footer fits the screen width', async ({ page }, testInfo) => {
  // Fonts are `font-display: optional`: a slow phone keeps the fallback, so the fit must hold with it.
  await page.route('**/*.woff2', (route) => route.abort());
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  await footer.scrollIntoViewIfNeeded();
  await page.waitForTimeout(SETTLE_MS);
  await footer.screenshot({ path: shotPath(testInfo.project.name, 'footer') });

  // Mobile emulation widens innerWidth to fit overflowing content, so compare to the real viewport.
  const viewportWidth = page.viewportSize()?.width ?? 0;
  const rightmost = await footer.evaluate((el) =>
    Math.max(
      ...[...el.querySelectorAll('a, button, li, p')].map(
        (child) => child.getBoundingClientRect().right,
      ),
    ),
  );

  expect(rightmost - viewportWidth).toBeLessThanOrEqual(0);
});
