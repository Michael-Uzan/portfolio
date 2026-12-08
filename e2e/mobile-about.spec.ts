import { expect, test } from '@playwright/test';
import { SECTION_IDS } from '../src/consts/sections.consts.ts';
import { shotPath } from './mobile.utils.ts';

test.use({ reducedMotion: 'no-preference' });

/** Long enough for the decode, the card entrance and the typed line to finish. */
const SETTLE_MS = 3500;

test('About fits the screen width and reads clear', async ({ page }, testInfo) => {
  // Fonts are `font-display: optional`: a slow phone keeps the fallback, so the fit must hold with it.
  await page.route('**/*.woff2', (route) => route.abort());
  await page.goto('/');
  const section = page.locator(`#${SECTION_IDS.about}`);
  await section.evaluate((el) => {
    scrollTo(0, el.getBoundingClientRect().top + scrollY);
  });
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: shotPath(testInfo.project.name, 'about-top') });
  await section.evaluate((el) => {
    scrollTo(0, el.getBoundingClientRect().bottom + scrollY - innerHeight);
  });
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: shotPath(testInfo.project.name, 'about-bottom') });

  // Mobile emulation widens innerWidth to fit overflowing content, so compare to the real viewport.
  const rightmost = await section
    .locator('p, h2, li')
    .evaluateAll((els) => Math.max(...els.map((el) => el.getBoundingClientRect().right)));
  expect(rightmost).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
});
