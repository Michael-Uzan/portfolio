import { expect, test } from '@playwright/test';
import { SECTION_IDS } from '../src/consts/sections.consts.ts';

/** The intro types first, then the hint waits its idle delay. */
const HINT_TIMEOUT_MS = 15_000;

test.describe('tap hint on phones', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('tap hint sits between the heading and the terminal', async ({ page }) => {
    const section = page.locator(`#${SECTION_IDS.bulletTime}`);
    await section.evaluate((el) => {
      scrollTo(0, el.getBoundingClientRect().top + scrollY);
    });
    const hint = section.locator('[data-tap-hint]');
    // It shows once the intro has typed and the idle delay has passed.
    await expect(hint).toHaveCSS('opacity', '1', { timeout: HINT_TIMEOUT_MS });
    const labelBox = await hint.locator('span').last().boundingBox();
    const label = labelBox?.y ?? 0;
    const labelBottom = label + (labelBox?.height ?? 0);
    const terminalTop =
      (await section.getByRole('region', { name: 'Terminal about Michael' }).boundingBox())?.y ?? 0;
    const headingBottom = await section
      .getByRole('heading')
      .first()
      .evaluate((el) => el.getBoundingClientRect().bottom);

    expect(label).toBeGreaterThanOrEqual(headingBottom);
    expect(labelBottom).toBeLessThanOrEqual(terminalTop);
  });
});
