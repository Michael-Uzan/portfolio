import { expect, test } from '@playwright/test';
import { shotPath } from './mobile.utils.ts';

/** Load bar + decode (`PAGE_LOAD`), plus a margin; the config imports `@/` paths e2e can't resolve. */
const LOAD_IN_MS = 2100;
// hlid has all four detail kinds; pokedex has the widest code and tables.
const SLUGS = ['hlid', 'trello-clone', 'pokedex'] as const;

for (const slug of SLUGS) {
  test(`project page ${slug}: fits the phone width, title on the first screen`, async ({
    page,
  }, testInfo) => {
    await page.goto(`/projects/${slug}`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(LOAD_IN_MS);
    await page.screenshot({ path: shotPath(testInfo.project.name, `project-${slug}-top`) });
    await page.screenshot({
      path: shotPath(testInfo.project.name, `project-${slug}-full`),
      fullPage: true,
    });
    const viewport = page.viewportSize() ?? { width: 0, height: 0 };

    // Mobile emulation widens innerWidth to fit overflowing content, so compare to the real viewport.
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(viewport.width);
    const title = (await page.getByRole('heading', { level: 1 }).boundingBox()) ?? {
      x: -1,
      y: 0,
      width: 0,
      height: Infinity,
    };
    expect(title.x).toBeGreaterThanOrEqual(0);
    expect(title.x + title.width).toBeLessThanOrEqual(viewport.width);
    expect(title.y + title.height).toBeLessThanOrEqual(viewport.height);
    await expect(page.locator('[data-rain-decode]')).toHaveCount(0);
  });
}
