import { expect, test } from '@playwright/test';
import { shotPath } from './mobile.utils.ts';

const SETTLE_MS = 800;

test('the footer fits the screen width', async ({ page }, testInfo) => {
  // Inter is a separate file: a slow phone shows its fallback first, so the fit must hold with it.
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

test('the chevron opens the project list, which fits the screen', async ({ page }, testInfo) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  await footer.scrollIntoViewIfNeeded();
  const list = footer.locator('#footer-projects');
  await expect(list.getByRole('link').first()).toBeHidden();

  await footer.getByRole('button', { name: /show projects/i }).click();
  await page.waitForTimeout(SETTLE_MS);
  await list.scrollIntoViewIfNeeded();
  await footer.screenshot({ path: shotPath(testInfo.project.name, 'footer-projects') });

  const viewportWidth = page.viewportSize()?.width ?? 0;
  for (const link of await list.getByRole('link').all()) {
    await expect(link).toBeVisible();
    const box = (await link.boundingBox()) ?? { x: -1, width: Infinity };
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewportWidth);
  }
});
