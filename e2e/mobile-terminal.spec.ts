import { expect, test } from '@playwright/test';
import { SECTION_IDS } from '../src/consts/sections.consts.ts';
import { shotPath } from './mobile.utils.ts';

const SETTLE_MS = 800;

test.describe('bullet time terminal on phones', () => {
  test('every block fits without scrolling, fallback font too', async ({ page }, testInfo) => {
    // VT323 is `font-display: optional`: on a slow phone it never shows and the wider fallback renders.
    await page.route('**/vt323-*.woff2', (route) => route.abort());
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const section = page.locator(`#${SECTION_IDS.bulletTime}`);
    await section.evaluate((el) => {
      scrollTo(0, el.getBoundingClientRect().top + scrollY);
    });
    const terminal = section.getByRole('region', { name: 'Terminal about Michael' });
    const groups = section.locator('[data-group]');
    const fitsTerminal = () => terminal.evaluate((el) => el.scrollHeight <= el.clientHeight);
    // The cursor must not stretch its line, or rows below jump as it moves down.
    const lineHeights = () =>
      terminal
        .locator('[aria-hidden="true"] > p')
        .evaluateAll((lines) => [
          ...new Set(lines.map((line) => line.getBoundingClientRect().height)),
        ]);
    const count = await groups.count();

    await expect(terminal).toBeVisible();
    await page.waitForTimeout(SETTLE_MS);
    expect(await fitsTerminal()).toBe(true);
    for (let index = 0; index < count; index++) {
      const group = groups.nth(index);
      // Clicks are ignored while a block types, so retry until this group stops.
      await expect(async () => {
        await group.evaluate((el: HTMLElement) => {
          el.click();
        });
        await expect(group).toHaveAttribute('aria-hidden', 'true', { timeout: 200 });
      }).toPass();
      await page.waitForTimeout(SETTLE_MS);
      await page.screenshot({ path: shotPath(testInfo.project.name, `terminal-${index + 1}`) });

      expect(await fitsTerminal(), `block ${index + 1}`).toBe(true);
      expect(await lineHeights(), `block ${index + 1} line heights`).toHaveLength(1);
    }
  });
});
