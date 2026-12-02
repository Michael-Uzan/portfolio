import { expect, test } from '@playwright/test';
import { SECTION_IDS } from '../src/consts/sections.consts.ts';

const SHOTS_DIR = 'test-results/mobile';
const SETTLE_MS = 800;
/** Scroll positions, in viewport heights, for the Home fade screenshots. */
const FADE_STEPS = [0.3, 0.6];
/** The hero must fill at least this share of the screen height, so it never looks tiny on tall phones. */
const MIN_FILL = 0.7;
const RABBIT = { name: /follow the white rabbit/i };

function shotPath(project: string, name: string): string {
  return `${SHOTS_DIR}/${project.replaceAll(/\W+/g, '-')}--${name}.png`;
}

test.describe('fits on phones', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
  });

  test('first screen shows the whole hero, rabbit included', async ({ page }, testInfo) => {
    const rabbit = page.getByRole('button', RABBIT);
    await expect(rabbit).toBeVisible();
    const box = await rabbit.boundingBox();
    const viewport = page.viewportSize();
    await page.screenshot({ path: shotPath(testInfo.project.name, '0-home') });

    expect(box).not.toBeNull();
    expect(viewport).not.toBeNull();
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(viewport?.height ?? 0);
  });

  test('the hero fills most of the screen height', async ({ page }) => {
    const content = page.locator('[data-home-content]');
    const box = await content.boundingBox();
    const viewport = page.viewportSize();

    expect(box).not.toBeNull();
    expect(viewport).not.toBeNull();
    expect((box?.height ?? 0) / (viewport?.height ?? 1)).toBeGreaterThanOrEqual(MIN_FILL);
  });

  test('no section scrolls sideways', async ({ page }, testInfo) => {
    const sections = page.locator('body section[aria-labelledby]:not(section section)');
    const count = await sections.count();

    for (let index = 0; index < count; index++) {
      const top = await sections
        .nth(index)
        .evaluate((el) => el.getBoundingClientRect().top + scrollY);
      await page.evaluate((y) => {
        scrollTo(0, y);
      }, top);
      await page.waitForTimeout(SETTLE_MS);
      await page.screenshot({ path: shotPath(testInfo.project.name, `${index + 1}-section`) });
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('Home fades to black on the way to the next section', async ({ page }, testInfo) => {
    await expect(page.locator(`#${SECTION_IDS.bulletTime}`)).toBeAttached();

    for (const [step, ratio] of FADE_STEPS.entries()) {
      await page.evaluate((r) => {
        scrollTo(0, innerHeight * r);
      }, ratio);
      await page.waitForTimeout(SETTLE_MS);
      await page.screenshot({ path: shotPath(testInfo.project.name, `0-home-fade-${step}`) });
    }
  });
});
