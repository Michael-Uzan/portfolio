import { expect, test, type Locator, type Page } from '@playwright/test';
import { SECTION_IDS } from '../src/consts/sections.consts.ts';
import { shotPath } from './mobile.utils.ts';

const SETTLE_MS = 800;
const TILE_COUNT = 8;
/** The section's scroll-out veil may barely start while the constellation is on screen. */
const MAX_VEIL_OPACITY = 0.05;

/** Mobile emulation widens innerWidth to fit overflowing content, so compare to the real viewport. */
async function expectOnScreen(page: Page, target: Locator): Promise<void> {
  const viewport = page.viewportSize() ?? { width: 0, height: 0 };
  const box = (await target.boundingBox()) ?? { x: -1, y: 0, width: 0, height: Infinity };
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
});

test('projects: the whole constellation fits one screen', async ({ page }, testInfo) => {
  const constellation = page.getByTestId('projects-constellation');
  await constellation.evaluate((element) => {
    scrollTo(0, element.getBoundingClientRect().top + scrollY);
  });
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: shotPath(testInfo.project.name, 'projects-constellation') });
  const tiles = constellation.locator('[data-project-tile]');

  await expect(tiles).toHaveCount(TILE_COUNT);
  for (const tile of await tiles.all()) {
    await expectOnScreen(page, tile);
    // Neither the tile nor its frame may clip: the name and the caption show in full.
    const clipped = await tile.evaluate((button) =>
      [button, button.firstElementChild].some(
        (element) => element !== null && element.scrollHeight > element.clientHeight + 1,
      ),
    );
    expect(clipped).toBe(false);
  }
  const veilOpacity = await page
    .locator(`#${SECTION_IDS.projects} > div.z-20`)
    .evaluate((veil) => Number(getComputedStyle(veil).opacity));
  expect(veilOpacity).toBeLessThan(MAX_VEIL_OPACITY);
});

test('projects: the heading and intro fit above the constellation', async ({ page }, testInfo) => {
  const section = page.locator(`#${SECTION_IDS.projects}`);
  await section.evaluate((element) => {
    scrollTo(0, element.getBoundingClientRect().top + scrollY);
  });
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: shotPath(testInfo.project.name, 'projects-top') });

  await expectOnScreen(page, section.getByRole('heading', { level: 2 }));
  await expectOnScreen(page, section.getByText(/Tap one to load it/));
  // Short phones too: every project shows without scrolling past the heading.
  for (const tile of await section.locator('[data-project-tile]').all()) {
    await expectOnScreen(page, tile);
  }
});

test('projects: a tap opens a bottom sheet that fits the screen', async ({ page }, testInfo) => {
  await page.locator('[data-project-tile="hlid"]').click();
  const sheet = page.getByRole('dialog', { name: 'HLID' });
  await expect(sheet).toBeVisible();
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: shotPath(testInfo.project.name, 'projects-sheet') });

  await expectOnScreen(page, sheet);
  await expect(sheet.getByRole('link', { name: /open project/i })).toBeVisible();
});
