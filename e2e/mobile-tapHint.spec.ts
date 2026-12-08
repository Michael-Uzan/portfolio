import { expect, test, type Locator, type Page } from '@playwright/test';
import { SECTION_IDS } from '../src/consts/sections.consts.ts';

/** A block types first, then the hint shows. */
const HINT_TIMEOUT_MS = 15_000;

async function expectHintClear(page: Page, section: Locator): Promise<void> {
  const hint = section.locator('[data-tap-hint]');
  await expect(hint).toBeVisible({ timeout: HINT_TIMEOUT_MS });
  const label = await hint.locator('span').last().boundingBox();
  const terminal = await section
    .getByRole('region', { name: 'Terminal about Michael' })
    .boundingBox();
  const headingBottom = await section
    .getByRole('heading')
    .first()
    .evaluate((el) => el.getBoundingClientRect().bottom);
  if (!label || !terminal) {
    throw new Error('hint label or terminal missing');
  }

  expect(label.y).toBeGreaterThanOrEqual(headingBottom);
  expect(label.y + label.height).toBeLessThanOrEqual(terminal.y);
  expect(label.x).toBeGreaterThanOrEqual(0);
  expect(label.x + label.width).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
}

test.describe('tap hint on phones', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('both tap hints sit between the heading and the terminal', async ({ page }, testInfo) => {
    const section = page.locator(`#${SECTION_IDS.bulletTime}`);
    await section.evaluate((el) => {
      scrollTo(0, el.getBoundingClientRect().top + scrollY);
    });
    const shot = (name: string) =>
      page.screenshot({ path: `test-results/mobile/${testInfo.project.name}-${name}.png` });

    await expectHintClear(page, section);
    await shot('hint-1');
    // The cluster never stops drifting, so skip Playwright's wait for it to hold still.
    await section.locator('[data-group]:has([data-tap-hint])').click({ force: true });
    await expect(section.locator('[data-tap-hint]')).toContainText('click again', {
      timeout: HINT_TIMEOUT_MS,
    });
    await expectHintClear(page, section);
    await shot('hint-2');
  });
});
