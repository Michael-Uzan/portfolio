import { expect, test, type Page } from '@playwright/test';
import { SECTION_IDS } from '../src/consts/sections.consts.ts';

const TOP_TOLERANCE_PX = 80;
const STABLE_POLLS = 3;
/** Inside the 0.18s rise of the logo hop. */
const HALF_HOP_MS = 90;

/** Scrolls to the footer and waits until the page height stops changing (Journey settles after a jump). */
async function reachFooter(page: Page): Promise<void> {
  await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
  let stable = 0;
  let last = -1;
  await expect
    .poll(async () => {
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      stable = height === last ? stable + 1 : 0;
      last = height;

      return stable;
    })
    .toBeGreaterThanOrEqual(STABLE_POLLS);
  await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
}

test.describe('footer', () => {
  // A footer that grows under the reader moves the scroll position, which cancels a running glide.
  test('keeps its height when the lazy quote arrives', async ({ page }) => {
    let release = () => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(/FooterQuote-[^/]*\.js$/, async (route) => {
      await held;
      await route.continue();
    });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const footer = page.getByRole('contentinfo');
    const height = () => footer.evaluate((element) => element.getBoundingClientRect().height);
    await expect(footer).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const before = await height();

    release();
    await expect(footer.getByRole('button', { name: /there is no spoon/i })).toBeAttached();

    expect(await height()).toBe(before);
  });

  test('a nav link glides to its section', async ({ page }) => {
    await page.goto('/');
    await reachFooter(page);
    const footer = page.getByRole('contentinfo');

    await footer.getByRole('link', { name: 'Stack invaders' }).click();

    await expect
      .poll(() =>
        page
          .locator(`#${SECTION_IDS.stackInvaders}`)
          .evaluate((section) => Math.abs(section.getBoundingClientRect().top)),
      )
      .toBeLessThan(TOP_TOLERANCE_PX);
  });

  test('the rabbit takes you back to the top', async ({ page }) => {
    await page.goto('/');
    await reachFooter(page);

    await page.getByRole('button', { name: /back to top/i }).click();

    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(TOP_TOLERANCE_PX);
  });

  test('nav links land on the section from a page without the sections', async ({ page }) => {
    await page.goto('/no-such-page');
    await page.getByRole('contentinfo').scrollIntoViewIfNeeded();

    await page.getByRole('contentinfo').getByRole('link', { name: 'My journey' }).click();

    await expect(page).toHaveURL(new RegExp(`/#${SECTION_IDS.journey}$`));
    await expect
      .poll(() =>
        page
          .locator(`#${SECTION_IDS.journey}`)
          .evaluate((section) => Math.abs(section.getBoundingClientRect().top)),
      )
      .toBeLessThan(TOP_TOLERANCE_PX);
  });

  test('the rabbit leads home from a page without the sections', async ({ page }) => {
    await page.goto('/no-such-page');

    await page.getByRole('button', { name: /back to top/i }).click();

    await expect(page).toHaveURL(/\/$/);
  });

  test('a double click still lands the rabbit back on its baseline', async ({ page }) => {
    await page.goto('/');
    await reachFooter(page);
    const button = page.getByRole('button', { name: /back to top/i });

    await button.click();
    await page.waitForTimeout(HALF_HOP_MS);
    await button.click({ force: true });

    await expect
      .poll(() => button.locator('svg').evaluate((rabbit) => getComputedStyle(rabbit).transform))
      .toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  });

  test('copy email reports the result', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');

    await page.getByRole('button', { name: 'Copy email' }).click();

    await expect(page.getByRole('contentinfo').getByRole('status')).toHaveText('> copied');
  });
});
